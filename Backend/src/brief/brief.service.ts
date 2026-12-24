import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { buildBrief } from '../brief-engine/buildBrief';
import { BriefResult, PriceBar } from '../brief-engine/types';
import { PrismaService } from '../prisma/prisma.service';

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function parseValidDate(raw: string): Date {
  if (!ISO_DATE_RE.test(raw)) {
    throw new BadRequestException('Invalid date format. Expected YYYY-MM-DD.');
  }
  const parsed = new Date(`${raw}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== raw) {
    throw new BadRequestException(`Invalid calendar date: ${raw}`);
  }
  return parsed;
}

@Injectable()
export class BriefService {
  constructor(private readonly prisma: PrismaService) {}

  async getBrief(dateParam?: string): Promise<BriefResult> {
    let targetDate: Date;

    if (dateParam) {
      targetDate = parseValidDate(dateParam.trim());
    } else {
      const latest = await this.prisma.dailyPrice.aggregate({
        _max: { date: true },
      });
      if (!latest._max.date) {
        throw new NotFoundException('No market data available yet.');
      }
      targetDate = latest._max.date;
    }

    const briefDate = targetDate.toISOString().slice(0, 10);

    const hasDataForDate = await this.prisma.dailyPrice.findFirst({
      where: { date: targetDate },
      select: { id: true },
    });
    if (!hasDataForDate) {
      throw new NotFoundException(`No market data found for date ${briefDate}.`);
    }

    const watchlistItems = await this.prisma.watchlist.findMany({
      include: { instrument: true },
      orderBy: { symbol: 'asc' },
    });

    if (watchlistItems.length === 0) {
      return { date: briefDate, cards: [] };
    }

    const symbols = watchlistItems.map((item) => item.symbol);
    const priceRows = await this.prisma.dailyPrice.findMany({
      where: {
        symbol: { in: symbols },
        date: { lte: targetDate },
      },
      orderBy: [{ symbol: 'asc' }, { date: 'asc' }],
    });

    const barsBySymbol = new Map<string, PriceBar[]>();
    for (const row of priceRows) {
      const list = barsBySymbol.get(row.symbol) ?? [];
      list.push({
        date: row.date.toISOString().slice(0, 10),
        open: Number(row.open),
        high: Number(row.high),
        low: Number(row.low),
        close: Number(row.close),
        volume: Number(row.volume),
      });
      barsBySymbol.set(row.symbol, list);
    }

    const stocks = watchlistItems.map((item) => ({
      instrument: {
        symbol: item.instrument.symbol,
        name: item.instrument.name,
        sector: item.instrument.sector,
      },
      bars: barsBySymbol.get(item.symbol) ?? [],
    }));

    return buildBrief(stocks, briefDate);
  }
}

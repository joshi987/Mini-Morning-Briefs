import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class WatchlistService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    const items = await this.prisma.watchlist.findMany({
      include: { instrument: true },
      orderBy: { symbol: 'asc' },
    });

    return items.map((item) => ({
      symbol: item.symbol,
      name: item.instrument.name,
      sector: item.instrument.sector,
      addedAt: item.addedAt.toISOString(),
    }));
  }

  async add(rawSymbol: string) {
    const symbol = rawSymbol.trim().toUpperCase();

    const instrument = await this.prisma.instrument.findUnique({
      where: { symbol },
    });
    if (!instrument) {
      throw new NotFoundException(`Unknown symbol: ${symbol}`);
    }

    const existing = await this.prisma.watchlist.findUnique({
      where: { symbol },
    });
    if (existing) {
      throw new ConflictException(`${symbol} is already on the watchlist`);
    }

    const created = await this.prisma.watchlist.create({
      data: { symbol },
      include: { instrument: true },
    });

    return {
      symbol: created.symbol,
      name: created.instrument.name,
      sector: created.instrument.sector,
      addedAt: created.addedAt.toISOString(),
    };
  }

  async remove(rawSymbol: string) {
    const symbol = rawSymbol.trim().toUpperCase();

    const existing = await this.prisma.watchlist.findUnique({
      where: { symbol },
    });
    if (!existing) {
      throw new NotFoundException(`${symbol} is not on the watchlist`);
    }

    await this.prisma.watchlist.delete({
      where: { symbol },
    });

    return { removed: symbol };
  }
}

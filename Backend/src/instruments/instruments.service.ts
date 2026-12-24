import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class InstrumentsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.instrument.findMany({
      orderBy: { symbol: 'asc' },
      select: {
        symbol: true,
        name: true,
        sector: true,
      },
    });
  }
}

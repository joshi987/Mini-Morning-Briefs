import { Module } from '@nestjs/common';
import { BriefModule } from './brief/brief.module';
import { InstrumentsModule } from './instruments/instruments.module';
import { PrismaModule } from './prisma/prisma.module';
import { WatchlistModule } from './watchlist/watchlist.module';

@Module({
  imports: [PrismaModule, InstrumentsModule, WatchlistModule, BriefModule],
})
export class AppModule {}

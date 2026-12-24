import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { AddWatchlistDto } from './dto/add-watchlist.dto';
import { WatchlistService } from './watchlist.service';

@Controller('watchlist')
export class WatchlistController {
  constructor(private readonly watchlistService: WatchlistService) {}

  @Get()
  findAll() {
    return this.watchlistService.findAll();
  }

  @Post()
  add(@Body() dto: AddWatchlistDto) {
    return this.watchlistService.add(dto.symbol);
  }

  @Delete(':symbol')
  remove(@Param('symbol') symbol: string) {
    return this.watchlistService.remove(symbol);
  }
}

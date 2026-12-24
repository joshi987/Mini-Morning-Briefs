import { Controller, Get, Query } from '@nestjs/common';
import { BriefService } from './brief.service';

@Controller('brief')
export class BriefController {
  constructor(private readonly briefService: BriefService) {}

  @Get()
  getBrief(@Query('date') date?: string) {
    return this.briefService.getBrief(date);
  }
}

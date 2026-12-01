import { Controller, Get, Query, BadRequestException } from '@nestjs/common';
import { InstrumentsService } from './instruments.service.js';

@Controller('instruments')
export class InstrumentsController {
  constructor(private readonly instruments: InstrumentsService) {}
  @Get()
  findAll() { return this.instruments.findAll(); }
  @Get('lookup')
  findOne(@Query('marketId') marketId: string) {
    if (typeof marketId !== 'string' || !marketId.trim()) throw new BadRequestException('marketId required');
    return this.instruments.findOne(marketId);
  }
}

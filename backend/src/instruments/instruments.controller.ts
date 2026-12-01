import { Controller, Get, Query, BadRequestException, Post, Body } from '@nestjs/common';
import { InstrumentsService } from './instruments.service.js';

import { PositionPreviewDto } from './position-preview.dto.js';
import { estimateLinearPosition } from './instrument-calculator.js';

@Controller('instruments')
export class InstrumentsController {
  constructor(private readonly instruments: InstrumentsService) {}
  @Post('position-preview')
  async preview(@Body() dto: PositionPreviewDto) {
    return estimateLinearPosition(await this.instruments.findOne(dto.marketId), dto);
  }
  @Get()
  findAll() { return this.instruments.findAll(); }
  @Get('lookup')
  findOne(@Query('marketId') marketId: string) {
    if (typeof marketId !== 'string' || !marketId.trim()) throw new BadRequestException('marketId required');
    return this.instruments.findOne(marketId);
  }
}

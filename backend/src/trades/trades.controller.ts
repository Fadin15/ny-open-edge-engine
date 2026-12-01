
import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';

import { TradesService } from './trades.service.js';
import { OpenTradeDto } from './dto/open-trade.dto.js';
import { CloseTradeDto } from './dto/close-trade.dto.js';

@Controller('trades')
export class TradesController {
  constructor(private readonly tradesService: TradesService) {}

  @Get()
  findAll() {
    return this.tradesService.findAll();
  }

  @Get('account/:accountId')
  findByAccount(
    @Param('accountId', ParseIntPipe) accountId: number,
  ) {
    return this.tradesService.findByAccount(accountId);
  }

  @Post('open')
  open(@Body() dto: OpenTradeDto) {
    return this.tradesService.openFromSignal(dto);
  }

  @Post(':id/close')
  close(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CloseTradeDto,
  ) {
    return this.tradesService.close(id, dto);
  }
}
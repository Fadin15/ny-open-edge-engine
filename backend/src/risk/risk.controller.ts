import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  ParseIntPipe,
} from '@nestjs/common';

import { RiskService } from './risk.service.js';
import { InitializeRiskDto } from './dto/initialize-risk.dto.js';

@Controller('risk')
export class RiskController {
  constructor(private readonly riskService: RiskService) {}

  @Post('initialize')
  initialize(@Body() dto: InitializeRiskDto) {
    return this.riskService.initialize(dto);
  }

  @Get(':accountId')
  getToday(@Param('accountId', ParseIntPipe) accountId: number) {
    return this.riskService.getToday(accountId);
  }

  @Get(':accountId/check')
  checkAccount(@Param('accountId', ParseIntPipe) accountId: number) {
    return this.riskService.checkAccount(accountId);
  }
}
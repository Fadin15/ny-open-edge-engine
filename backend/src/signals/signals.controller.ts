
import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';

import { SignalsService } from './signals.service.js';
import { CreateSignalDto } from './dto/create-signal.dto.js';

@Controller('signals')
export class SignalsController {
  constructor(private readonly signalsService: SignalsService) {}

  @Post()
  create(@Body() dto: CreateSignalDto) {
    return this.signalsService.create(dto);
  }

  @Get()
  findAll() {
    return this.signalsService.findAll();
  }

  @Post(':id/approve')
  approve(@Param('id', ParseIntPipe) id: number) {
    return this.signalsService.approve(id);
  }

  @Post(':id/reject')
  reject(
    @Param('id', ParseIntPipe) id: number,
    @Body('reason') reason: string,
  ) {
    return this.signalsService.reject(id, reason);
  }
}
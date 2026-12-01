
import { Module } from '@nestjs/common';
import { RiskModule } from '../risk/risk.module.js';
import { SignalsController } from './signals.controller.js';
import { SignalsService } from './signals.service.js';

@Module({
  imports: [RiskModule],
  controllers: [SignalsController],
  providers: [SignalsService],
})
export class SignalsModule {}
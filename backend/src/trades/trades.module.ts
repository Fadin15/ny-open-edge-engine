
import { InstrumentsModule } from '../instruments/instruments.module.js';
import { Module } from '@nestjs/common';
import { RiskModule } from '../risk/risk.module.js';
import { TradesController } from './trades.controller.js';
import { TradesService } from './trades.service.js';

@Module({
  imports: [RiskModule, InstrumentsModule],
  controllers: [TradesController],
  providers: [TradesService],
})
export class TradesModule {}
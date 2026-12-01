import { PortfolioPreviewController } from './portfolio-preview.controller.js';

import { Module } from '@nestjs/common';
import { RiskController } from './risk.controller.js';
import { RiskService } from './risk.service.js';

@Module({
  controllers: [RiskController, PortfolioPreviewController],
  providers: [RiskService],
  exports: [RiskService],
})
export class RiskModule {}
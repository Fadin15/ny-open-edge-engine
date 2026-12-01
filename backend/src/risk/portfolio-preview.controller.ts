import { Body, Controller, Post } from '@nestjs/common';
import { PortfolioPreviewDto } from './portfolio-preview.dto.js';
import { previewPortfolioRisk } from './portfolio-preview.js';
@Controller('risk/portfolio')
export class PortfolioPreviewController {
  @Post('preview')
  preview(@Body() dto: PortfolioPreviewDto) { return previewPortfolioRisk(dto); }
}

import { IsNumber, Min } from 'class-validator';
export class PortfolioPreviewDto {
  @IsNumber() @Min(0) equity!: number;
  @IsNumber() @Min(0) dailyStartingEquity!: number;
  @IsNumber() @Min(0) accountEquityFloor!: number;
  @IsNumber() @Min(0) dailyLossLimit!: number;
  @IsNumber() @Min(0) reservedRisk!: number;
  @IsNumber() @Min(0) proposedRisk!: number;
}

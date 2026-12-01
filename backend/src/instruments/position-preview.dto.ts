import { IsIn, IsNumber, IsOptional, IsString, IsNotEmpty, Min } from 'class-validator';
export class PositionPreviewDto {
  @IsString() @IsNotEmpty() marketId!: string;
  @IsIn(['LONG','SHORT']) direction!: 'LONG'|'SHORT';
  @IsNumber() entryPrice!: number;
  @IsNumber() stopLoss!: number;
  @IsNumber() riskBudget!: number;
  @IsNumber() @Min(1) leverage!: number;
  @IsNumber() availableMargin!: number;
  @IsOptional() @IsNumber() takeProfit?: number;
}

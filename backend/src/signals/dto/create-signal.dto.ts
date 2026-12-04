
import {
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

export class CreateSignalDto {
  @IsInt()
  @Min(1)
  accountId!: number;

  @IsString()
  symbol!: string;

  @IsOptional()
  @IsString()
  marketId?: string;

  @IsIn(['LONG', 'SHORT'])
  direction!: string;

  @IsString()
  setup!: string;

  @IsOptional()
  @IsNumber()
  entryPrice?: number;

  @IsOptional()
  @IsNumber()
  stopLoss?: number;

  @IsOptional()
  @IsNumber()
  takeProfit?: number;
}
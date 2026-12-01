
import { IsInt, IsNumber, Min } from 'class-validator';

export class InitializeRiskDto {
  @IsInt()
  @Min(1)
  accountId!: number;

  @IsNumber()
  @Min(0.01)
  startingBalance!: number;

  @IsNumber()
  @Min(0.01)
  dailyLossLimit!: number;

  @IsNumber()
  @Min(0.01)
  maxDrawdown!: number;
}
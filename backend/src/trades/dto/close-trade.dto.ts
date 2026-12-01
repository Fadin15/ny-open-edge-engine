
import { IsNumber, Min } from 'class-validator';

export class CloseTradeDto {
  @IsNumber()
  @Min(0.000001)
  exitPrice!: number;
}
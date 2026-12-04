
import { IsInt, IsNumber, Min } from 'class-validator';

export class OpenTradeDto {
  @IsInt()
  @Min(1)
  signalId!: number;

  @IsNumber()
  @Min(Number.MIN_VALUE)
  quantity!: number;
}
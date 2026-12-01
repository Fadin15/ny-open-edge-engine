
import { IsInt, IsNumber, Min } from 'class-validator';

export class OpenTradeDto {
  @IsInt()
  @Min(1)
  signalId!: number;

  @IsNumber()
  @Min(0.01)
  quantity!: number;
}
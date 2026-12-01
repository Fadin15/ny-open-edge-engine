
import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateAccountDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string;

  @IsOptional()
  @IsIn(['ACTIVE', 'INACTIVE', 'DISABLED'])
  status?: string;
}

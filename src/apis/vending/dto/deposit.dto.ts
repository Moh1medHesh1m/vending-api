import { IsInt, IsPositive } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class DepositDto {
  @ApiProperty({ 
    description: 'Amount to deposit in cents (only 5, 10, 20, 50, 100 cents allowed)',
    example: 50,
    enum: [5, 10, 20, 50, 100]
  })
  @IsInt() @IsPositive() amount!: number;
}



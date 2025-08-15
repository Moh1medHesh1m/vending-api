import { IsInt, IsPositive, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class BuyDto {
  @ApiProperty({ 
    description: 'UUID of the product to buy',
    example: '550e8400-e29b-41d4-a716-446655440000',
    format: 'uuid'
  })
  @IsUUID() productId!: string;
  
  @ApiProperty({ 
    description: 'Quantity of products to buy',
    example: 2,
    minimum: 1
  })
  @IsInt() @IsPositive() quantity!: number;
}



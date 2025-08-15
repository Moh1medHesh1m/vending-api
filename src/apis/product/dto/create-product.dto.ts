import { IsInt, IsNotEmpty, IsString, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateProductDto {
  @ApiProperty({ 
    description: 'Name of the product',
    example: 'Coca Cola'
  })
  @IsString() @IsNotEmpty() productName!: string;
  
  @ApiProperty({ 
    description: 'Cost of the product in cents (minimum 5 cents)',
    example: 50,
    minimum: 5
  })
  @IsInt() @Min(5) cost!: number;
  
  @ApiProperty({ 
    description: 'Amount available in stock',
    example: 10,
    minimum: 0
  })
  @IsInt() @Min(0) amountAvailable!: number;
}



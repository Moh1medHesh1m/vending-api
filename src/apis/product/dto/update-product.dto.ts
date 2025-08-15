import { IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateProductDto {
  @ApiProperty({ 
    description: 'New name of the product (optional)',
    example: 'Premium Coca Cola',
    required: false
  })
  @IsOptional() @IsString() @IsNotEmpty() productName?: string;
  
  @ApiProperty({ 
    description: 'New cost of the product in cents (optional, minimum 5 cents)',
    example: 60,
    minimum: 5,
    required: false
  })
  @IsOptional() @IsInt() @Min(5) cost?: number;
  
  @ApiProperty({ 
    description: 'New amount available in stock (optional)',
    example: 15,
    minimum: 0,
    required: false
  })
  @IsOptional() @IsInt() @Min(0) amountAvailable?: number;
}



import { IsEnum, IsOptional, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '../../../domain/enums/user-role.enum';

export class UpdateUserDto {
  @ApiProperty({ 
    description: 'New username (optional)',
    example: 'new_username',
    required: false
  })
  @IsOptional() @IsString() username?: string;
  
  @ApiProperty({ 
    description: 'New password (optional, minimum 6 characters)',
    example: 'newpassword123',
    minLength: 6,
    required: false
  })
  @IsOptional() @IsString() @MinLength(6) password?: string;
  
  @ApiProperty({ 
    description: 'New user role (optional)',
    enum: UserRole,
    example: UserRole.SELLER,
    required: false
  })
  @IsOptional() @IsEnum(UserRole) role?: UserRole;
}



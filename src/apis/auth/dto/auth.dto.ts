import { IsEnum, IsNotEmpty, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '../../../domain/enums/user-role.enum';

export class RegisterDto {
  @ApiProperty({ 
    description: 'Username for the new user',
    example: 'john_buyer'
  })
  @IsString()
  @IsNotEmpty()
  username!: string;

  @ApiProperty({ 
    description: 'Password for the new user (minimum 6 characters)',
    example: 'password123',
    minLength: 6
  })
  @IsString()
  @MinLength(6)
  password!: string;

  @ApiProperty({ 
    description: 'User role',
    enum: UserRole,
    example: UserRole.BUYER
  })
  @IsEnum(UserRole)
  role!: UserRole;
}

export class LoginDto {
  @ApiProperty({ 
    description: 'Username',
    example: 'john_buyer'
  })
  @IsString()
  @IsNotEmpty()
  username!: string;

  @ApiProperty({ 
    description: 'Password',
    example: 'password123'
  })
  @IsString()
  @IsNotEmpty()
  password!: string;
}



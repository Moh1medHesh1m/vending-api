import { Body, Controller, Get, HttpCode, Param, Post, Req, UseGuards, Put, Delete } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody, ApiBearerAuth } from '@nestjs/swagger';
import { AuthApplicationService } from '../../application/auth';
import { RegisterDto, LoginDto } from './dto/auth.dto';
import { JwtAuthGuard } from '../../application/auth/jwt.guard';
import { UpdateUserDto } from './dto/update-user.dto';
import { RequestWithUser } from '../../application/auth/request.types';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { ListUsersQuery } from '../../application/users/queries/list/list-users.query';
import { UpdateUserCommand } from '../../application/users/commands/update/update-user.command';
import { DeleteUserCommand } from '../../application/users/commands/delete/delete-user.command';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthApplicationService,
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post('register')
  @ApiOperation({ summary: 'Register a new user' })
  @ApiBody({ type: RegisterDto })
  @ApiResponse({ 
    status: 201, 
    description: 'User successfully registered',
    schema: {
      example: {
        accessToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  @ApiResponse({ status: 409, description: 'Username already exists' })
  async register(@Body() dto: RegisterDto) {
    return this.auth.register(dto);
  }

  @Post('login')
  @HttpCode(200)
  @ApiOperation({ summary: 'Login user' })
  @ApiBody({ type: LoginDto })
  @ApiResponse({ 
    status: 200, 
    description: 'User successfully logged in',
    schema: {
      example: {
        accessToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
      }
    }
  })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  async login(@Body() dto: LoginDto) {
    return this.auth.login(dto);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Get current user information' })
  @ApiResponse({ 
    status: 200, 
    description: 'Current user information',
    schema: {
      example: {
        userId: 'uuid',
        username: 'john_buyer',
        role: 'BUYER'
      }
    }
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async me(@Req() req: RequestWithUser) {
    return req.user;
  }

  @Get('users')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'List all users' })
  @ApiResponse({ 
    status: 200, 
    description: 'List of all users',
    schema: {
      example: [
        {
          id: 'uuid',
          username: 'john_buyer',
          role: 'BUYER',
          deposit: 0
        }
      ]
    }
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async listUsers() {
    return this.queryBus.execute(new ListUsersQuery());
  }

  @Put('users/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Update user information' })
  @ApiBody({ type: UpdateUserDto })
  @ApiResponse({ 
    status: 200, 
    description: 'User successfully updated',
    schema: {
      example: { id: 'uuid' }
    }
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async updateUser(@Param('id') id: string, @Body() dto: UpdateUserDto) {
    const data: any = {};
    if (dto.username) data.username = dto.username;
    if (dto.password) data.passwordHash = await (await import('argon2')).hash(dto.password);
    if (dto.role) data.role = dto.role;
    await this.commandBus.execute(new UpdateUserCommand(id, data));
    return { id };
  }

  @Delete('users/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @HttpCode(204)
  @ApiOperation({ summary: 'Delete user' })
  @ApiResponse({ status: 204, description: 'User successfully deleted' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async deleteUser(@Param('id') id: string) {
    await this.commandBus.execute(new DeleteUserCommand(id));
  }
}

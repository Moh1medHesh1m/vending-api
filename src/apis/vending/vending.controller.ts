import { Body, Controller, HttpCode, Post, Req, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody, ApiBearerAuth } from '@nestjs/swagger';
import { IsInt, IsPositive, IsUUID } from 'class-validator';
import { JwtAuthGuard } from '../../application/auth/jwt.guard';
import { Roles } from '../../application/auth/roles.decorator';
import { RolesGuard } from '../../application/auth/roles.guard';
import { CommandBus } from '@nestjs/cqrs';
import { DepositCommand } from '../../application/vending/commands/deposit/deposit.command';
import { BuyCommand } from '../../application/vending/commands/buy/buy.command';
import { ResetDepositCommand } from '../../application/vending/commands/reset/reset.command';
import { DepositDto } from './dto/deposit.dto';
import { BuyDto } from './dto/buy.dto';
import { RequestWithUser } from '../../application/auth/request.types';
import { UserRole } from '../../domain/enums/user-role.enum';

@ApiTags('Vending Machine')
@Controller('vending')
export class VendingController {
  constructor(private readonly commandBus: CommandBus) {}

  @Post('deposit')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.BUYER)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Deposit coins into vending machine (BUYER only)' })
  @ApiBody({ 
    type: DepositDto,
    description: 'Accepted coin values: 5, 10, 20, 50, 100 cents'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Coins successfully deposited',
    schema: {
      example: {
        userId: 'uuid',
        totalDeposit: 75,
        message: 'Deposited 25 cents. Total deposit: 75 cents'
      }
    }
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - BUYER role required' })
  @ApiResponse({ status: 400, description: 'Invalid coin value (only 5, 10, 20, 50, 100 allowed)' })
  async deposit(@Body() dto: DepositDto, @Req() req: RequestWithUser) {
    return this.commandBus.execute(new DepositCommand(req.user.userId, dto.amount));
  }

  @Post('buy')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.BUYER)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Buy products from vending machine (BUYER only)' })
  @ApiBody({ type: BuyDto })
  @ApiResponse({ 
    status: 200, 
    description: 'Purchase successful',
    schema: {
      example: {
        products: [
          {
            id: 'uuid',
            productName: 'Coca Cola',
            quantity: 2,
            unitCost: 50,
            totalCost: 100
          }
        ],
        totalSpent: 100,
        change: {
          '5': 1,
          '10': 0,
          '20': 1,
          '50': 0,
          '100': 0
        },
        remainingDeposit: 0
      }
    }
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - BUYER role required' })
  @ApiResponse({ status: 400, description: 'Insufficient funds or insufficient stock' })
  @ApiResponse({ status: 404, description: 'Product not found' })
  async buy(@Body() dto: BuyDto, @Req() req: RequestWithUser) {
    return this.commandBus.execute(new BuyCommand(req.user.userId, dto.productId, dto.quantity));
  }

  @Post('reset')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.BUYER)
  @ApiBearerAuth('JWT-auth')
  @HttpCode(200)
  @ApiOperation({ summary: 'Reset deposit - return all deposited coins (BUYER only)' })
  @ApiResponse({ 
    status: 200, 
    description: 'Deposit successfully reset',
    schema: {
      example: {
        returnedAmount: 75,
        change: {
          '5': 1,
          '10': 0,
          '20': 1,
          '50': 1,
          '100': 0
        },
        message: 'Returned 75 cents'
      }
    }
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - BUYER role required' })
  async reset(@Req() req: RequestWithUser) {
    return this.commandBus.execute(new ResetDepositCommand(req.user.userId));
  }
}

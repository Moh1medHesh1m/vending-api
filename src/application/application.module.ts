import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { PassportModule } from '@nestjs/passport';
import { InfrastructureModule } from '../infrastructure/infrastructure.module';
import { DepositCommandHandler } from './vending/commands/deposit/deposit.handler';
import { BuyCommandHandler } from './vending/commands/buy/buy.handler';
import { ResetDepositCommandHandler } from './vending/commands/reset/reset.handler';
import { CreateProductCommandHandler } from './products/commands/create/create-product.handler';
import { UpdateProductCommandHandler } from './products/commands/update/update-product.handler';
import { DeleteProductCommandHandler } from './products/commands/delete/delete-product.handler';
import { ListUsersQueryHandler } from './users/queries/list/list-users.handler';
import { UpdateUserCommandHandler } from './users/commands/update/update-user.handler';
import { DeleteUserCommandHandler } from './users/commands/delete/delete-user.handler';
import { JwtAuthGuard } from './auth/jwt.guard';
import { RolesGuard } from './auth/roles.guard';
import { JwtStrategy } from './auth/jwt.strategy';

const handlers = [
  DepositCommandHandler,
  BuyCommandHandler,
  ResetDepositCommandHandler,
  CreateProductCommandHandler,
  UpdateProductCommandHandler,
  DeleteProductCommandHandler,
  ListUsersQueryHandler,
  UpdateUserCommandHandler,
  DeleteUserCommandHandler,
];

@Module({
  imports: [CqrsModule, PassportModule, InfrastructureModule],
  providers: [...handlers, JwtAuthGuard, RolesGuard, JwtStrategy],
  exports: [CqrsModule, JwtAuthGuard, RolesGuard, JwtStrategy],
})
export class ApplicationModule {}



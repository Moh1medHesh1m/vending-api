import { BadRequestException, Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { BuyCommand } from './buy.command';
import { UNIT_OF_WORK, UnitOfWork } from '../../../ports/unit-of-work.repo';
import { USER_REPO, UserRepo } from '../../../ports/user.repo';
import { PRODUCT_REPO, ProductRepo } from '../../../ports/product.repo';
import { Coins } from '../../../../domain/value-objects/coins.vo';

@CommandHandler(BuyCommand)
export class BuyCommandHandler implements ICommandHandler<BuyCommand> {
  constructor(
    @Inject(UNIT_OF_WORK) private readonly uow: UnitOfWork,
    @Inject(USER_REPO) private readonly users: UserRepo,
    @Inject(PRODUCT_REPO) private readonly products: ProductRepo,
  ) {}

  async execute(cmd: BuyCommand) {
    if (cmd.quantity <= 0) throw new BadRequestException('Invalid quantity');
    return this.uow.transaction(async (m) => {
      const u = await this.users.findBuyerForUpdate(cmd.userId, m);
      if (!u) throw new BadRequestException('User not found');
      const p = await this.products.findForUpdate(cmd.productId, m);
      if (!p) throw new BadRequestException('Product not found');
      if (p.amountAvailable < cmd.quantity) throw new BadRequestException('Not enough stock');
      const total = p.cost * cmd.quantity;
      if (u.deposit < total) throw new BadRequestException('Insufficient deposit');
      const remaining = u.deposit - total;
      const change = Coins.makeChange(remaining);
      await this.products.saveStock(p.id, p.amountAvailable - cmd.quantity, m);
      await this.users.saveDeposit(cmd.userId, 0, m);
      return {
        totalSpent: total,
        product: { id: p.id, name: p.productName, cost: p.cost },
        quantity: cmd.quantity,
        change,
      };
    });
  }
}



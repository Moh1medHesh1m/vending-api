import { BadRequestException, Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { DepositCommand } from './deposit.command';
import { UNIT_OF_WORK, UnitOfWork } from '../../../ports/unit-of-work.repo';
import { USER_REPO, UserRepo } from '../../../ports/user.repo';
import { Coins } from '../../../../domain/value-objects/coins.vo';

@CommandHandler(DepositCommand)
export class DepositCommandHandler implements ICommandHandler<DepositCommand> {
  constructor(
    @Inject(UNIT_OF_WORK) private readonly uow: UnitOfWork,
    @Inject(USER_REPO) private readonly users: UserRepo,
  ) {}

  async execute(cmd: DepositCommand) {
    if (!Coins.isAllowed(cmd.amount)) throw new BadRequestException('Invalid coin');
    await this.uow.transaction(async (m) => {
      const u = await this.users.findBuyerForUpdate(cmd.userId, m);
      if (!u) throw new BadRequestException('User not found');
      await this.users.saveDeposit(cmd.userId, u.deposit + cmd.amount, m);
    });
    return { status: 'ok' };
  }
}



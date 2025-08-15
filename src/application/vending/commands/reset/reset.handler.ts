import { BadRequestException, Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { ResetDepositCommand } from './reset.command';
import { UNIT_OF_WORK, UnitOfWork } from '../../../ports/unit-of-work.repo';
import { USER_REPO, UserRepo } from '../../../ports/user.repo';
import { Coins } from '../../../../domain/value-objects/coins.vo';

@CommandHandler(ResetDepositCommand)
export class ResetDepositCommandHandler implements ICommandHandler<ResetDepositCommand> {
  constructor(
    @Inject(UNIT_OF_WORK) private readonly uow: UnitOfWork,
    @Inject(USER_REPO) private readonly users: UserRepo,
  ) {}

  async execute(cmd: ResetDepositCommand) {
    let change = { 5: 0, 10: 0, 20: 0, 50: 0, 100: 0 } as any;
    await this.uow.transaction(async (m) => {
      const u = await this.users.findBuyerForUpdate(cmd.userId, m);
      if (!u) throw new BadRequestException('User not found');
      change = Coins.makeChange(u.deposit) as any;
      await this.users.saveDeposit(cmd.userId, 0, m);
    });
    return { change };
  }
}



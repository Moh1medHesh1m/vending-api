import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { USER_REPO, UserRepo } from '../../../ports/user.repo';
import { UpdateUserCommand } from './update-user.command';

@CommandHandler(UpdateUserCommand)
export class UpdateUserCommandHandler implements ICommandHandler<UpdateUserCommand> {
  constructor(@Inject(USER_REPO) private readonly users: UserRepo) {}
  async execute(cmd: UpdateUserCommand) {
    await this.users.update(cmd.id, cmd.data);
    return { id: cmd.id };
  }
}



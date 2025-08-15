import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { USER_REPO, UserRepo } from '../../../ports/user.repo';
import { DeleteUserCommand } from './delete-user.command';

@CommandHandler(DeleteUserCommand)
export class DeleteUserCommandHandler implements ICommandHandler<DeleteUserCommand> {
  constructor(@Inject(USER_REPO) private readonly users: UserRepo) {}
  async execute(cmd: DeleteUserCommand) {
    await this.users.delete(cmd.id);
    return { id: cmd.id };
  }
}



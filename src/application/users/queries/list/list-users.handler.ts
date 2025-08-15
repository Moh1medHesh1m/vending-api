import { Inject } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { USER_REPO, UserRepo } from '../../../ports/user.repo';
import { ListUsersQuery } from './list-users.query';

@QueryHandler(ListUsersQuery)
export class ListUsersQueryHandler implements IQueryHandler<ListUsersQuery> {
  constructor(@Inject(USER_REPO) private readonly users: UserRepo) {}
  async execute(_: ListUsersQuery) {
    return this.users.list();
  }
}



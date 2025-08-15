import { Request } from 'express';

import { UserRole } from '../../domain/enums/user-role.enum';

export interface JwtUser {
  userId: string;
  role: UserRole;
  username: string;
}

export type RequestWithUser = Request & { user: JwtUser };



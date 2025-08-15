import { SetMetadata } from '@nestjs/common';
import { UserRole } from '../../domain/enums/user-role.enum';

export const ROLES_KEY = 'roles';
export type Role = UserRole;
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);



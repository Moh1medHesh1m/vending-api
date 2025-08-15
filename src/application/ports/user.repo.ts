import { UserRole } from '../../domain/enums/user-role.enum';

export const USER_REPO = Symbol('USER_REPO');
export interface UserRepo {
  findById(id: string): Promise<{ id: string; role: UserRole; deposit: number } | null>;
  findBuyerForUpdate(id: string, manager?: any): Promise<any | null>;
  saveDeposit(id: string, deposit: number, manager?: any): Promise<void>;
  create(u: { username: string; passwordHash: string; role: UserRole }): Promise<string>;
  findByUsername(username: string): Promise<{ id: string; username: string; passwordHash: string; role: UserRole; deposit: number } | null>;
  list(): Promise<Array<{ id: string; username: string; role: UserRole; deposit: number }>>;
  update(id: string, data: { username?: string; passwordHash?: string; role?: UserRole }): Promise<void>;
  delete(id: string): Promise<void>;
}

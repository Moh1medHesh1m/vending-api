import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, EntityManager } from 'typeorm';
import { UserRepo } from '../../../../application/ports/user.repo';
import { UserRole } from '../../../../domain/enums/user-role.enum';
import { UserEntity } from '../entities/user.entity';

@Injectable()
export class UserTypeOrmRepo implements UserRepo {
  constructor(@InjectDataSource() private readonly ds: DataSource) {}

  async findById(id: string) {
    const u = await this.ds.getRepository(UserEntity).findOne({ where: { id } });
    return u ? { id: u.id, role: u.role as UserRole, deposit: u.deposit } : null;
    }

  async findByUsername(username: string) {
    const u = await this.ds.getRepository(UserEntity).findOne({ where: { username } });
    return u ? { id: u.id, username: u.username, passwordHash: u.passwordHash, role: u.role as UserRole, deposit: u.deposit } : null;
  }

  async findBuyerForUpdate(id: string, manager?: EntityManager) {
    const repo = (manager ?? this.ds).getRepository(UserEntity);
    return repo.createQueryBuilder('u')
      .setLock('pessimistic_write')
      .where('u.id = :id', { id })
      .getOne();
  }

  async saveDeposit(id: string, deposit: number, manager?: EntityManager) {
    const repo = (manager ?? this.ds).getRepository(UserEntity);
    await repo.update({ id }, { deposit });
  }

  async create(u: { username: string; passwordHash: string; role: UserRole }) {
    const row = await this.ds.getRepository(UserEntity).save({
      username: u.username,
      passwordHash: u.passwordHash,
      role: u.role,
    });
    return row.id;
  }

  async list() {
    const rows = await this.ds.getRepository(UserEntity).find();
    return rows.map(r => ({ id: r.id, username: r.username, role: r.role as UserRole, deposit: r.deposit }));
  }

  async update(id: string, data: { username?: string; passwordHash?: string; role?: UserRole }) {
    await this.ds.getRepository(UserEntity).update({ id }, data);
  }

  async delete(id: string) {
    await this.ds.getRepository(UserEntity).delete({ id });
  }
}

import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, EntityManager } from 'typeorm';
import { ProductRepo } from '../../../../application/ports/product.repo';
import { ProductEntity } from '../entities/product.entity';
import { UserEntity } from '../entities/user.entity';

@Injectable()
export class ProductTypeOrmRepo implements ProductRepo {
  constructor(@InjectDataSource() private readonly ds: DataSource) {}

  async findForUpdate(id: string, manager?: EntityManager) {
    const repo = (manager ?? this.ds).getRepository(ProductEntity);
    return repo.createQueryBuilder('p')
      .setLock('pessimistic_write')
      .innerJoinAndSelect('p.seller', 'seller')
      .where('p.id = :id', { id })
      .getOne();
  }

  async saveStock(id: string, amountAvailable: number, manager?: EntityManager) {
    const repo = (manager ?? this.ds).getRepository(ProductEntity);
    await repo.update({ id }, { amountAvailable });
  }

  async create(p: { productName: string; cost: number; amountAvailable: number; sellerId: string }) {
    const row = await this.ds.getRepository(ProductEntity).save({
      productName: p.productName,
      cost: p.cost,
      amountAvailable: p.amountAvailable,
      seller: { id: p.sellerId } as UserEntity,
    });
    return row.id;
  }

  async list() {
    const rows = await this.ds.getRepository(ProductEntity).find({ relations: { seller: true } });
    return rows.map(r => ({
      id: r.id, productName: r.productName, cost: r.cost, amountAvailable: r.amountAvailable, sellerId: r.seller.id
    }));
  }

  async delete(id: string, sellerId: string) {
    // Ensure ownership by sellerId
    const repo = this.ds.getRepository(ProductEntity);
    const row = await repo.findOne({ where: { id }, relations: { seller: true } });
    if (!row || row.seller.id !== sellerId) return;
    await repo.delete({ id });
  }

  async update(id: string, sellerId: string, data: { productName?: string; cost?: number; amountAvailable?: number }) {
    const repo = this.ds.getRepository(ProductEntity);
    const row = await repo.findOne({ where: { id }, relations: { seller: true } });
    if (!row || row.seller.id !== sellerId) return;
    await repo.update({ id }, data);
  }
}

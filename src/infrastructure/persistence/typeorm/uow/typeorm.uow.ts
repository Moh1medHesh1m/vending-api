import { Injectable } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import { UnitOfWork } from '../../../../application/ports/unit-of-work.repo';

@Injectable()
export class TypeOrmUnitOfWork implements UnitOfWork {
  constructor(private readonly ds: DataSource) {}
  async transaction<T>(work: (manager: EntityManager) => Promise<T>) {
    return this.ds.transaction(work);
  }
}

import { Module } from '@nestjs/common';
import { USER_REPO } from '../application/ports/user.repo';
import { PRODUCT_REPO } from '../application/ports/product.repo';
import { UNIT_OF_WORK } from '../application/ports/unit-of-work.repo';
import { HASHER } from '../application/ports/hasher.port';
import { JWT_PORT } from '../application/ports/jwt.port';
import { UserTypeOrmRepo } from './persistence/typeorm/repos/user.typeorm.repo';
import { ProductTypeOrmRepo } from './persistence/typeorm/repos/product.typeorm.repo';
import { TypeOrmUnitOfWork } from './persistence/typeorm/uow/typeorm.uow';
import { Argon2Hasher } from './security/argon2.hasher';
import { JwtAdapter } from './security/jwt.adapter';

@Module({
  providers: [
    { provide: USER_REPO, useClass: UserTypeOrmRepo },
    { provide: PRODUCT_REPO, useClass: ProductTypeOrmRepo },
    { provide: UNIT_OF_WORK, useClass: TypeOrmUnitOfWork },
    { provide: HASHER, useClass: Argon2Hasher },
    { provide: JWT_PORT, useClass: JwtAdapter },
  ],
  exports: [USER_REPO, PRODUCT_REPO, UNIT_OF_WORK, HASHER, JWT_PORT],
})
export class InfrastructureModule {}



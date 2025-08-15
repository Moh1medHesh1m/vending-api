import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { ProductsModule } from './product/product.module';
import { VendingModule } from './vending/vending.module';
import { UserEntity } from '../infrastructure/persistence/typeorm/entities/user.entity';
import { ProductEntity } from '../infrastructure/persistence/typeorm/entities/product.entity';
import { InfrastructureModule } from '../infrastructure/infrastructure.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([UserEntity, ProductEntity]),
    InfrastructureModule,
    AuthModule, ProductsModule, VendingModule,
  ],
  providers: [],
  exports: [],
})
export class ApisModule {}

import { Module } from '@nestjs/common';
import { ProductsController } from './products.controller';
import { InfrastructureModule } from '../../infrastructure/infrastructure.module';
import { ApplicationModule } from '../../application/application.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [InfrastructureModule, ApplicationModule, AuthModule],
  controllers: [ProductsController],
})
export class ProductsModule {}

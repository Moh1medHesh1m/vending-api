import { Module } from '@nestjs/common';
import { VendingController } from './vending.controller';
import { InfrastructureModule } from '../../infrastructure/infrastructure.module';
import { ApplicationModule } from '../../application/application.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [InfrastructureModule, ApplicationModule, AuthModule],
  controllers: [VendingController],
})
export class VendingModule {}

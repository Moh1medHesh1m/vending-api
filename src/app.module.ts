import { Module } from '@nestjs/common';
import { ConfigModule } from './infrastructure/config/config.module';
import { ConfigService } from '@nestjs/config';
import { ApisModule } from './apis/apis.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from './infrastructure/persistence/typeorm/entities/user.entity';
import { ProductEntity } from './infrastructure/persistence/typeorm/entities/product.entity';

@Module({
  imports: [
    ConfigModule,
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        url: config.get<string>('DATABASE_URL'),
        entities: [UserEntity, ProductEntity],
        synchronize: false,
        logging: false,
      }),
    }),
    ApisModule,
  ],
  providers: [],
})
export class AppModule {}

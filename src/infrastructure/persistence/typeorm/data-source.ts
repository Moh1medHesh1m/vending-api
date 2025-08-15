import 'dotenv/config';
import { DataSource } from 'typeorm';
import { UserEntity } from './entities/user.entity';
import { ProductEntity } from './entities/product.entity';

export default new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  entities: [UserEntity, ProductEntity],
  migrations: [__dirname + '/migrations/*{.ts,.js}'],
  synchronize: false,
  logging: false,
});

import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, Index } from 'typeorm';
import { UserEntity } from './user.entity';

@Entity('products')
export class ProductEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  productName!: string;

  @Column({ type: 'integer' }) // cents, multiple of 5
  cost!: number;

  @Column({ type: 'integer' })
  amountAvailable!: number;

  @Index()
  @ManyToOne(() => UserEntity, (u) => u.products, { onDelete: 'CASCADE' })
  seller!: UserEntity;
}

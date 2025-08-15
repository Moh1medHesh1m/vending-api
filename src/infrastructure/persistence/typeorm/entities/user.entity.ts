import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { ProductEntity } from './product.entity';
import { UserRole } from '../../../../domain/enums/user-role.enum';


@Entity('users')
export class UserEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true })
  username!: string;

  @Column()
  passwordHash!: string;

  @Column({ type: 'varchar' })
  role!: UserRole;

  @Column({ type: 'integer', default: 0 }) // cents
  deposit!: number;

  @OneToMany(() => ProductEntity, (p) => p.seller)
  products!: ProductEntity[];
}

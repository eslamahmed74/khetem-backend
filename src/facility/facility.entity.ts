import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { User } from '../users/user.entity';

@Entity('facilities')
export class Facility {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  commercialRegistrationNumber: string;

  @Column({ type: 'varchar', length: 255 })
  classification: string;

  @Column({ type: 'varchar', length: 255 })
  city: string;

  @Column({ type: 'varchar', length: 255 })
  neighborhood: string;

  @Column({ type: 'int' })
  numberOfEmployees: number;

  @Column({ type: 'int' })
  creationYear: number;

  @Column({ type: 'varchar', length: 500, nullable: true })
  logo?: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  commercialRegister?: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  municipalLicense?: string;

  @Column({ type: 'int', default: 1 })
  numberOfBranches: number;

  @Column({ type: 'varchar', length: 500, nullable: true })
  mainBranchAddress?: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  mainBranchLocationUrl?: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  facebookUrl?: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  instagramUrl?: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  twitterUrl?: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  linkedinUrl?: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  websiteUrl?: string;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @ManyToOne(() => User, { eager: true })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ type: 'uuid' })
  userId: string;

  @CreateDateColumn({ type: 'timestamp with time zone' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp with time zone' })
  updatedAt: Date;
}

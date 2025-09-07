import { BeforeInsert, Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn, Index, OneToMany } from 'typeorm';

export enum UserRole {
  ADMIN = 'admin',
  USER = 'user',
  OWNER = 'owner',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255 })
  name:string;

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 255, unique: true })
  phone: string;

  @Column({ type: 'varchar', length: 255 })
  password: string; // hashed password

  @Column({type:"enum",enum:UserRole,nullable:false,default:UserRole.USER})
  role:UserRole;

  @Column({type:"boolean",nullable:false,default:false})
  isActive:boolean;

  @Column({type:"boolean",nullable:false,default:false})
  isVerified:boolean;

  @Column({type:"boolean",nullable:false,default:false})
  isBlocked:boolean;

  @Column({ type: 'varchar', length: 255, nullable: true })
  hashedRefreshToken?: string | null;

  @CreateDateColumn({ type: 'timestamp with time zone' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp with time zone' })
  updatedAt: Date;

  @OneToMany('Facility', 'user')
  facilities: any[];
}

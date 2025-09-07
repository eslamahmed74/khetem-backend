import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, SelectQueryBuilder } from 'typeorm';
import { User, UserRole } from './user.entity';
import { SignupDto } from 'src/auth/dto/signup.dto';
import { CreateUserDto } from '../admin/dto/create-user.dto';
import { UpdateUserDto } from '../admin/dto/update-user.dto';
import { UsersQueryDto } from '../admin/dto/users-query.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly repo: Repository<User>,
  ) {}

  async create(dto:SignupDto,hashed:string): Promise<User> {
    const user = this.repo.create({...dto,password:hashed});
    return this.repo.save(user);
  }

  async createByAdmin(dto: CreateUserDto): Promise<User> {
    // Check if phone already exists
    const existingUser = await this.findByPhone(dto.phone);
    if (existingUser) {
      throw new ConflictException('Phone number already exists');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const user = this.repo.create({
      ...dto,
      password: hashedPassword,
      role: dto.role || UserRole.USER,
      isActive: dto.isActive ?? true,
      isVerified: dto.isVerified ?? false,
      isBlocked: dto.isBlocked ?? false,
    });

    return this.repo.save(user);
  }

  async updateByAdmin(id: string, dto: UpdateUserDto): Promise<User> {
    const user = await this.findById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Check if phone already exists for another user
    if (dto.phone && dto.phone !== user.phone) {
      const existingUser = await this.findByPhone(dto.phone);
      if (existingUser) {
        throw new ConflictException('Phone number already exists');
      }
    }

    // Hash password if provided
    if (dto.password) {
      dto.password = await bcrypt.hash(dto.password, 10);
    }

    await this.repo.update(id, dto);
    
    // Return the updated user by merging the original user with the updates
    const updatedUser = { ...user, ...dto };
    return updatedUser;
  }

  async blockUser(id: string): Promise<User> {
    const user = await this.findById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.role === UserRole.ADMIN) {
      throw new ConflictException('Cannot block admin users');
    }

    await this.repo.update(id, { isBlocked: true });
    
    // Return the updated user
    return { ...user, isBlocked: true };
  }

  async unblockUser(id: string): Promise<User> {
    const user = await this.findById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.repo.update(id, { isBlocked: false });
    
    // Return the updated user
    return { ...user, isBlocked: false };
  }

  async getUsersStatistics() {
    const totalUsers = await this.repo.count();
    const activeUsers = await this.repo.count({ where: { isActive: true } });
    const facilityOwners = await this.repo.count({ where: { role: UserRole.OWNER } });
    const blockedUsers = await this.repo.count({ where: { isBlocked: true } });

    return {
      totalUsers,
      activeUsers,
      facilityOwners,
      blockedUsers,
    };
  }

  async findAllWithPagination(query: UsersQueryDto) {
    const { page = 1, limit = 10, role, isBlocked, search } = query;
    const skip = (page - 1) * limit;

    let queryBuilder: SelectQueryBuilder<User> = this.repo.createQueryBuilder('user');

    // Apply filters
    if (role) {
      queryBuilder = queryBuilder.andWhere('user.role = :role', { role });
    }

    if (isBlocked !== undefined) {
      queryBuilder = queryBuilder.andWhere('user.isBlocked = :isBlocked', { isBlocked });
    }

    if (search) {
      queryBuilder = queryBuilder.andWhere(
        '(user.name ILIKE :search OR user.phone ILIKE :search)',
        { search: `%${search}%` }
      );
    }

    // Get total count
    const total = await queryBuilder.getCount();

    // Get paginated results
    const users = await queryBuilder
      .select([
        'user.id',
        'user.name',
        'user.phone',
        'user.role',
        'user.isActive',
        'user.isVerified',
        'user.isBlocked',
        'user.createdAt',
        'user.updatedAt'
      ])
      .orderBy('user.createdAt', 'DESC')
      .skip(skip)
      .take(limit)
      .getMany();

    return {
      users,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string): Promise<User | null> {
    return this.repo.findOne({ where: { id } });
  }

  async findAll(): Promise<User[]> {
    return this.repo.find();
  }

  async findByPhone(phone: string): Promise<User | null> {
    return this.repo.findOne({ where: { phone: phone } });
  }

  async findByName(name: string): Promise<User | null> {
    return this.repo.findOne({ where: { name } });
  }

  async setHashedRefreshToken(userId: string, hashedRefreshToken: string | null): Promise<void> {
    await this.repo.update({ id: userId }, { hashedRefreshToken });
  }
}

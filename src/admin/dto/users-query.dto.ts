import { IsEnum, IsOptional, IsString, IsBoolean, IsNumber, Min, Max } from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { UserRole } from '../../users/user.entity';

export class UsersQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number = 10;

  @IsOptional()
  @Transform(({ value }) => {
    // Handle empty values and special "all roles" cases
    if (value === '' || value === undefined || value === null) {
      return undefined; // Skip role filtering
    }
    // Handle Arabic text for "all roles"
    if (value === 'كل الأدوار' || value === 'All Roles' || value === 'all') {
      return undefined; // Skip role filtering
    }
    return value;
  })
  @IsEnum(UserRole, { message: 'role must be one of the following values: admin, user, owner' })
  role?: UserRole;

  @IsOptional()
  @Transform(({ value }) => {
    // Handle empty values and transform to boolean
    if (value === '' || value === undefined || value === null) {
      return undefined; // Skip filtering
    }
    return value === 'true';
  })
  @IsBoolean()
  isBlocked?: boolean;

  @IsOptional()
  @Transform(({ value }) => {
    // Handle empty search values
    if (value === '' || value === undefined || value === null) {
      return undefined; // Skip search filtering
    }
    return value;
  })
  @IsString()
  search?: string;
}

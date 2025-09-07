import { IsOptional, IsString, IsBoolean, IsNumber, Min, Max } from 'class-validator';
import { Transform, Type } from 'class-transformer';

export class FacilitiesQueryDto {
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
    // Handle empty values and transform to boolean
    if (value === '' || value === undefined || value === null) {
      return undefined; // Skip filtering
    }
    return value === 'true';
  })
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @Transform(({ value }) => {
    // Handle empty city values
    if (value === '' || value === undefined || value === null) {
      return undefined; // Skip filtering
    }
    return value;
  })
  @IsString()
  city?: string;

  @IsOptional()
  @Transform(({ value }) => {
    // Handle empty classification values
    if (value === '' || value === undefined || value === null) {
      return undefined; // Skip filtering
    }
    return value;
  })
  @IsString()
  classification?: string;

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

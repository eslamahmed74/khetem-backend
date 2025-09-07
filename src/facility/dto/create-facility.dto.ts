import { IsString, IsNumber, IsUUID, IsOptional, IsBoolean, Min, Max, Length, IsUrl, ValidateIf } from 'class-validator';

export class CreateFacilityDto {
  @IsString()
  @Length(1, 255)
  name: string;

  @IsString()
  @Length(1, 255)
  commercialRegistrationNumber: string;

  @IsString()
  @Length(1, 255)
  classification: string;

  @IsString()
  @Length(1, 255)
  city: string;

  @IsString()
  @Length(1, 255)
  neighborhood: string;

  @IsNumber()
  @Min(1)
  numberOfEmployees: number;

  @IsNumber()
  @Min(1900)
  @Max(new Date().getFullYear())
  creationYear: number;

  @IsOptional()
  @IsString()
  @Length(1, 500)
  logo?: string;

  @IsOptional()
  @IsString()
  @Length(1, 500)
  commercialRegister?: string;

  @IsOptional()
  @IsString()
  @Length(1, 500)
  municipalLicense?: string;

  @IsOptional()
  @IsNumber()
  @Min(1)
  numberOfBranches?: number;

  @IsOptional()
  @IsString()
  @Length(1, 500)
  mainBranchAddress?: string;

  @IsOptional()
  @IsUrl({}, { message: 'Main branch location URL must be a valid URL' })
  mainBranchLocationUrl?: string;

  @IsOptional()
  @ValidateIf((o) => o.facebookUrl !== null && o.facebookUrl !== undefined && o.facebookUrl !== '')
  @IsUrl({}, { message: 'Facebook URL must be a valid URL' })
  facebookUrl?: string;

  @IsOptional()
  @ValidateIf((o) => o.instagramUrl !== null && o.instagramUrl !== undefined && o.instagramUrl !== '')
  @IsUrl({}, { message: 'Instagram URL must be a valid URL' })
  instagramUrl?: string;

  @IsOptional()
  @ValidateIf((o) => o.twitterUrl !== null && o.twitterUrl !== undefined && o.twitterUrl !== '')
  @IsUrl({}, { message: 'Twitter URL must be a valid URL' })
  twitterUrl?: string;

  @IsOptional()
  @ValidateIf((o) => o.linkedinUrl !== null && o.linkedinUrl !== undefined && o.linkedinUrl !== '')
  @IsUrl({}, { message: 'LinkedIn URL must be a valid URL' })
  linkedinUrl?: string;

  @IsOptional()
  @ValidateIf((o) => o.websiteUrl !== null && o.websiteUrl !== undefined && o.websiteUrl !== '')
  @IsUrl({}, { message: 'Website URL must be a valid URL' })
  websiteUrl?: string;

  @IsUUID()
  userId: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

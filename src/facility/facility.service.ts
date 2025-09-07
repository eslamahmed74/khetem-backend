import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { Facility } from './facility.entity';
import { CreateFacilityDto } from './dto/create-facility.dto';
import { UpdateFacilityDto } from './dto/update-facility.dto';
import { FacilitiesQueryDto } from '../admin/dto/facilities-query.dto';

@Injectable()
export class FacilityService {
  constructor(
    @InjectRepository(Facility)
    private facilityRepository: Repository<Facility>,
  ) {}

  async create(createFacilityDto: CreateFacilityDto): Promise<Facility> {
    // Check if commercial registration number already exists
    const existingFacility = await this.facilityRepository.findOne({
      where: { commercialRegistrationNumber: createFacilityDto.commercialRegistrationNumber },
    });

    if (existingFacility) {
      throw new ConflictException('Facility with this commercial registration number already exists');
    }

    const facility = this.facilityRepository.create(createFacilityDto);
    return await this.facilityRepository.save(facility);
  }

  async findAll(): Promise<Facility[]> {
    return await this.facilityRepository.find({
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Facility> {
    const facility = await this.facilityRepository.findOne({
      where: { id },
      relations: ['user'],
    });

    if (!facility) {
      throw new NotFoundException(`Facility with ID ${id} not found`);
    }

    return facility;
  }

  async findByUserId(userId: string): Promise<Facility[]> {
    return await this.facilityRepository.find({
      where: { userId },
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });
  }

  async update(id: string, updateFacilityDto: UpdateFacilityDto): Promise<Facility> {
    const facility = await this.findOne(id);

    // Check if commercial registration number is being updated and if it already exists
    if (updateFacilityDto.commercialRegistrationNumber && 
        updateFacilityDto.commercialRegistrationNumber !== facility.commercialRegistrationNumber) {
      const existingFacility = await this.facilityRepository.findOne({
        where: { commercialRegistrationNumber: updateFacilityDto.commercialRegistrationNumber },
      });

      if (existingFacility) {
        throw new ConflictException('Facility with this commercial registration number already exists');
      }
    }

    Object.assign(facility, updateFacilityDto);
    return await this.facilityRepository.save(facility);
  }

  async remove(id: string): Promise<void> {
    const facility = await this.findOne(id);
    await this.facilityRepository.remove(facility);
  }

  async toggleActive(id: string): Promise<Facility> {
    const facility = await this.findOne(id);
    facility.isActive = !facility.isActive;
    return await this.facilityRepository.save(facility);
  }

  // Admin methods for facility management
  async getFacilitiesStatistics() {
    const totalFacilities = await this.facilityRepository.count();
    const activeFacilities = await this.facilityRepository.count({ where: { isActive: true } });
    const inactiveFacilities = await this.facilityRepository.count({ where: { isActive: false } });

    // Get unique cities count
    const citiesResult = await this.facilityRepository
      .createQueryBuilder('facility')
      .select('DISTINCT facility.city', 'city')
      .getRawMany();
    const uniqueCities = citiesResult.length;

    // Get unique classifications count
    const classificationsResult = await this.facilityRepository
      .createQueryBuilder('facility')
      .select('DISTINCT facility.classification', 'classification')
      .getRawMany();
    const uniqueClassifications = classificationsResult.length;

    return {
      totalFacilities,
      activeFacilities,
      inactiveFacilities,
      uniqueCities,
      uniqueClassifications,
    };
  }

  async findAllWithPagination(query: FacilitiesQueryDto) {
    const { page = 1, limit = 10, isActive, city, classification, search } = query;
    const skip = (page - 1) * limit;

    let queryBuilder: SelectQueryBuilder<Facility> = this.facilityRepository
      .createQueryBuilder('facility')
      .leftJoinAndSelect('facility.user', 'user');

    // Apply filters
    if (isActive !== undefined) {
      queryBuilder = queryBuilder.andWhere('facility.isActive = :isActive', { isActive });
    }

    if (city) {
      queryBuilder = queryBuilder.andWhere('facility.city ILIKE :city', { city: `%${city}%` });
    }

    if (classification) {
      queryBuilder = queryBuilder.andWhere('facility.classification ILIKE :classification', { 
        classification: `%${classification}%` 
      });
    }

    if (search) {
      queryBuilder = queryBuilder.andWhere(
        '(facility.name ILIKE :search OR facility.commercialRegistrationNumber ILIKE :search OR facility.city ILIKE :search)',
        { search: `%${search}%` }
      );
    }

    // Get total count
    const total = await queryBuilder.getCount();

    // Get paginated results
    const facilities = await queryBuilder
      .select([
        'facility.id',
        'facility.name',
        'facility.commercialRegistrationNumber',
        'facility.classification',
        'facility.city',
        'facility.neighborhood',
        'facility.numberOfEmployees',
        'facility.creationYear',
        'facility.numberOfBranches',
        'facility.isActive',
        'facility.createdAt',
        'facility.updatedAt',
        'user.id',
        'user.name',
        'user.phone',
        'user.role'
      ])
      .orderBy('facility.createdAt', 'DESC')
      .skip(skip)
      .take(limit)
      .getMany();

    return {
      facilities,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getFacilityDetails(id: string) {
    return await this.facilityRepository.findOne({
      where: { id },
      relations: ['user'],
      select: [
        'id',
        'name',
        'commercialRegistrationNumber',
        'classification',
        'city',
        'neighborhood',
        'numberOfEmployees',
        'creationYear',
        'logo',
        'commercialRegister',
        'municipalLicense',
        'numberOfBranches',
        'mainBranchAddress',
        'mainBranchLocationUrl',
        'facebookUrl',
        'instagramUrl',
        'twitterUrl',
        'linkedinUrl',
        'websiteUrl',
        'isActive',
        'createdAt',
        'updatedAt'
      ]
    });
  }
}

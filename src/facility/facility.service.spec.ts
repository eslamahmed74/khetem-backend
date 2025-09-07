import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FacilityService } from './facility.service';
import { Facility } from './facility.entity';
import { NotFoundException, ConflictException } from '@nestjs/common';

describe('FacilityService', () => {
  let service: FacilityService;
  let repository: Repository<Facility>;

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FacilityService,
        {
          provide: getRepositoryToken(Facility),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<FacilityService>(FacilityService);
    repository = module.get<Repository<Facility>>(getRepositoryToken(Facility));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a facility successfully', async () => {
      const createFacilityDto = {
        name: 'Test Facility',
        commercialRegistrationNumber: 'CR123456',
        classification: 'Restaurant',
        city: 'Riyadh',
        neighborhood: 'Al-Malaz',
        numberOfEmployees: 10,
        creationYear: 2020,
        userId: 'user-uuid',
      };

      const expectedFacility = { id: 'facility-uuid', ...createFacilityDto };

      mockRepository.findOne.mockResolvedValue(null);
      mockRepository.create.mockReturnValue(expectedFacility);
      mockRepository.save.mockResolvedValue(expectedFacility);

      const result = await service.create(createFacilityDto);

      expect(result).toEqual(expectedFacility);
      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { commercialRegistrationNumber: 'CR123456' },
      });
      expect(mockRepository.create).toHaveBeenCalledWith(createFacilityDto);
      expect(mockRepository.save).toHaveBeenCalledWith(expectedFacility);
    });

    it('should throw ConflictException if commercial registration number already exists', async () => {
      const createFacilityDto = {
        name: 'Test Facility',
        commercialRegistrationNumber: 'CR123456',
        classification: 'Restaurant',
        city: 'Riyadh',
        neighborhood: 'Al-Malaz',
        numberOfEmployees: 10,
        creationYear: 2020,
        userId: 'user-uuid',
      };

      const existingFacility = { id: 'existing-uuid', ...createFacilityDto };

      mockRepository.findOne.mockResolvedValue(existingFacility);

      await expect(service.create(createFacilityDto)).rejects.toThrow(
        ConflictException,
      );
    });
  });

  describe('findOne', () => {
    it('should return a facility if found', async () => {
      const facilityId = 'facility-uuid';
      const expectedFacility = { id: facilityId, name: 'Test Facility' };

      mockRepository.findOne.mockResolvedValue(expectedFacility);

      const result = await service.findOne(facilityId);

      expect(result).toEqual(expectedFacility);
      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: facilityId },
        relations: ['user'],
      });
    });

    it('should throw NotFoundException if facility not found', async () => {
      const facilityId = 'non-existent-uuid';

      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne(facilityId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});

import { Test, TestingModule } from '@nestjs/testing';
import { FacilityController } from './facility.controller';
import { FacilityService } from './facility.service';
import { CreateFacilityDto } from './dto/create-facility.dto';
import { UpdateFacilityDto } from './dto/update-facility.dto';

describe('FacilityController', () => {
  let controller: FacilityController;
  let service: FacilityService;

  const mockFacilityService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    findByUserId: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
    toggleActive: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FacilityController],
      providers: [
        {
          provide: FacilityService,
          useValue: mockFacilityService,
        },
      ],
    }).compile();

    controller = module.get<FacilityController>(FacilityController);
    service = module.get<FacilityService>(FacilityService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a facility', async () => {
      const createFacilityDto: CreateFacilityDto = {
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

      mockFacilityService.create.mockResolvedValue(expectedFacility);

      const result = await controller.create(createFacilityDto);

      expect(result).toEqual(expectedFacility);
      expect(service.create).toHaveBeenCalledWith(createFacilityDto);
    });
  });

  describe('findAll', () => {
    it('should return an array of facilities', async () => {
      const expectedFacilities = [
        { id: 'facility-1', name: 'Facility 1' },
        { id: 'facility-2', name: 'Facility 2' },
      ];

      mockFacilityService.findAll.mockResolvedValue(expectedFacilities);

      const result = await controller.findAll();

      expect(result).toEqual(expectedFacilities);
      expect(service.findAll).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return a facility by id', async () => {
      const facilityId = 'facility-uuid';
      const expectedFacility = { id: facilityId, name: 'Test Facility' };

      mockFacilityService.findOne.mockResolvedValue(expectedFacility);

      const result = await controller.findOne(facilityId);

      expect(result).toEqual(expectedFacility);
      expect(service.findOne).toHaveBeenCalledWith(facilityId);
    });
  });

  describe('update', () => {
    it('should update a facility', async () => {
      const facilityId = 'facility-uuid';
      const updateFacilityDto: UpdateFacilityDto = {
        name: 'Updated Facility Name',
      };

      const expectedFacility = { id: facilityId, ...updateFacilityDto };

      mockFacilityService.update.mockResolvedValue(expectedFacility);

      const result = await controller.update(facilityId, updateFacilityDto);

      expect(result).toEqual(expectedFacility);
      expect(service.update).toHaveBeenCalledWith(facilityId, updateFacilityDto);
    });
  });

  describe('remove', () => {
    it('should remove a facility', async () => {
      const facilityId = 'facility-uuid';

      mockFacilityService.remove.mockResolvedValue(undefined);

      await controller.remove(facilityId);

      expect(service.remove).toHaveBeenCalledWith(facilityId);
    });
  });
});

import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseUUIDPipe,
  UseInterceptors,
  UploadedFiles,
  BadRequestException,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { FacilityService } from './facility.service';
import { CreateFacilityDto } from './dto/create-facility.dto';
import { UpdateFacilityDto } from './dto/update-facility.dto';
import { CreateFacilityWithFilesDto } from './dto/create-facility-with-files.dto';
import { UpdateFacilityWithFilesDto } from './dto/update-facility-with-files.dto';
import { FileUploadService } from '../common/services/file-upload.service';

@Controller('facilities')
export class FacilityController {
  constructor(
    private readonly facilityService: FacilityService,
    private readonly fileUploadService: FileUploadService,
  ) {}

  @Post()
  create(@Body() createFacilityDto: CreateFacilityDto) {
    return this.facilityService.create(createFacilityDto);
  }

  @Get()
  findAll() {
    return this.facilityService.findAll();
  }

  @Get('user/:userId')
  findByUserId(@Param('userId', ParseUUIDPipe) userId: string) {
    return this.facilityService.findByUserId(userId);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.facilityService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateFacilityDto: UpdateFacilityDto,
  ) {
    return this.facilityService.update(id, updateFacilityDto);
  }

  @Patch(':id/toggle-active')
  toggleActive(@Param('id', ParseUUIDPipe) id: string) {
    return this.facilityService.toggleActive(id);
  }

  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.facilityService.remove(id);
  }

  @Post('with-files')
  @UseInterceptors(FilesInterceptor('files', 3, {
    limits: {
      fileSize: 5 * 1024 * 1024, // 5MB limit
    },
  }))
  async createWithFiles(
    @Body() createFacilityDto: CreateFacilityWithFilesDto,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    // Validate files
    const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf'];
    const maxSize = 5 * 1024 * 1024; // 5MB

    if (files && files.length > 0) {
      files.forEach(file => {
        this.fileUploadService.validateFile(file, allowedTypes, maxSize);
      });
    }

    // Upload files to Supabase
    let logoUrl: string | undefined;
    let commercialRegisterUrl: string | undefined;
    let municipalLicenseUrl: string | undefined;

    if (files && files.length > 0) {
      const uploadedUrls = await this.fileUploadService.uploadMultipleFiles(
        files,
        'khetem',
        'facilities',
      );

      // Assign files based on order: logo, commercialRegister, municipalLicense
      if (uploadedUrls[0]) logoUrl = uploadedUrls[0];
      if (uploadedUrls[1]) commercialRegisterUrl = uploadedUrls[1];
      if (uploadedUrls[2]) municipalLicenseUrl = uploadedUrls[2];
    }

    // Create facility with file URLs
    const facilityData: CreateFacilityDto = {
      ...createFacilityDto,
      logo: logoUrl,
      commercialRegister: commercialRegisterUrl,
      municipalLicense: municipalLicenseUrl,
    };

    return this.facilityService.create(facilityData);
  }

  @Patch(':id/with-files')
  @UseInterceptors(FilesInterceptor('files', 3, {
    limits: {
      fileSize: 5 * 1024 * 1024, // 5MB limit
    },
  }))
  async updateWithFiles(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateFacilityDto: UpdateFacilityWithFilesDto,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    // Get existing facility to check for old files
    const existingFacility = await this.facilityService.findOne(id);

    // Validate files
    const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf'];
    const maxSize = 5 * 1024 * 1024; // 5MB

    if (files && files.length > 0) {
      files.forEach(file => {
        this.fileUploadService.validateFile(file, allowedTypes, maxSize);
      });
    }

    // Upload new files to Supabase
    let logoUrl: string | undefined;
    let commercialRegisterUrl: string | undefined;
    let municipalLicenseUrl: string | undefined;

    if (files && files.length > 0) {
      const uploadedUrls = await this.fileUploadService.uploadMultipleFiles(
        files,
        'khetem',
        'facilities',
      );

      // Assign files based on order: logo, commercialRegister, municipalLicense
      if (uploadedUrls[0]) logoUrl = uploadedUrls[0];
      if (uploadedUrls[1]) commercialRegisterUrl = uploadedUrls[1];
      if (uploadedUrls[2]) municipalLicenseUrl = uploadedUrls[2];
    }

    // Delete old files if new ones are uploaded
    try {
      if (logoUrl && existingFacility.logo) {
        await this.fileUploadService.deleteFileByUrl('khetem', existingFacility.logo);
      }
      if (commercialRegisterUrl && existingFacility.commercialRegister) {
        await this.fileUploadService.deleteFileByUrl('khetem', existingFacility.commercialRegister);
      }
      if (municipalLicenseUrl && existingFacility.municipalLicense) {
        await this.fileUploadService.deleteFileByUrl('khetem', existingFacility.municipalLicense);
      }
    } catch (error) {
      // Log error but don't fail the update
      console.error('Error deleting old files:', error);
    }

    // Update facility with new file URLs
    const facilityData: UpdateFacilityDto = {
      ...updateFacilityDto,
      ...(logoUrl && { logo: logoUrl }),
      ...(commercialRegisterUrl && { commercialRegister: commercialRegisterUrl }),
      ...(municipalLicenseUrl && { municipalLicense: municipalLicenseUrl }),
    };

    return this.facilityService.update(id, facilityData);
  }

  @Post(':id/upload-logo')
  @UseInterceptors(FilesInterceptor('logo', 1, {
    limits: {
      fileSize: 5 * 1024 * 1024, // 5MB limit
    },
  }))
  async uploadLogo(
    @Param('id', ParseUUIDPipe) id: string,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    if (!files || files.length === 0) {
      throw new BadRequestException('Logo file is required');
    }

    const file = files[0];
    const allowedTypes = ['image/jpeg', 'image/png'];
    const maxSize = 5 * 1024 * 1024; // 5MB

    this.fileUploadService.validateFile(file, allowedTypes, maxSize);

    // Get existing facility
    const existingFacility = await this.facilityService.findOne(id);

    // Upload new logo
    const logoUrl = await this.fileUploadService.uploadFile(
        files[0],
        'khetem',
        'facilities/logos',
      );

    // Delete old logo if exists
    if (existingFacility.logo) {
      try {
        await this.fileUploadService.deleteFileByUrl('khetem', existingFacility.logo);
      } catch (error) {
        console.error('Error deleting old logo:', error);
      }
    }

    // Update facility with new logo URL
    return this.facilityService.update(id, { logo: logoUrl });
  }

  @Post(':id/upload-commercial-register')
  @UseInterceptors(FilesInterceptor('commercialRegister', 1, {
    limits: {
      fileSize: 5 * 1024 * 1024, // 5MB limit
    },
  }))
  async uploadCommercialRegister(
    @Param('id', ParseUUIDPipe) id: string,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    if (!files || files.length === 0) {
      throw new BadRequestException('Commercial register file is required');
    }

    const file = files[0];
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png'];
    const maxSize = 5 * 1024 * 1024; // 5MB

    this.fileUploadService.validateFile(file, allowedTypes, maxSize);

    // Get existing facility
    const existingFacility = await this.facilityService.findOne(id);

    // Upload new commercial register
    const commercialRegisterUrl = await this.fileUploadService.uploadFile(
        files[0],
        'khetem',
        'facilities/commercial-registers',
      );

    // Delete old commercial register if exists
    if (existingFacility.commercialRegister) {
      try {
        await this.fileUploadService.deleteFileByUrl('khetem', existingFacility.commercialRegister);
      } catch (error) {
        console.error('Error deleting old commercial register:', error);
      }
    }

    // Update facility with new commercial register URL
    return this.facilityService.update(id, { commercialRegister: commercialRegisterUrl });
  }

  @Post(':id/upload-municipal-license')
  @UseInterceptors(FilesInterceptor('municipalLicense', 1, {
    limits: {
      fileSize: 5 * 1024 * 1024, // 5MB limit
    },
  }))
  async uploadMunicipalLicense(
    @Param('id', ParseUUIDPipe) id: string,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    if (!files || files.length === 0) {
      throw new BadRequestException('Municipal license file is required');
    }

    const file = files[0];
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png'];
    const maxSize = 5 * 1024 * 1024; // 5MB

    this.fileUploadService.validateFile(file, allowedTypes, maxSize);

    // Get existing facility
    const existingFacility = await this.facilityService.findOne(id);

    // Upload new municipal license
    const municipalLicenseUrl = await this.fileUploadService.uploadFile(
        files[0],
        'khetem',
        'facilities/municipal-licenses',
      );

    // Delete old municipal license if exists
    if (existingFacility.municipalLicense) {
      try {
        await this.fileUploadService.deleteFileByUrl('khetem', existingFacility.municipalLicense);
      } catch (error) {
        console.error('Error deleting old municipal license:', error);
      }
    }

    // Update facility with new municipal license URL
    return this.facilityService.update(id, { municipalLicense: municipalLicenseUrl });
  }
}

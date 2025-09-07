import { PartialType } from '@nestjs/mapped-types';
import { CreateFacilityWithFilesDto } from './create-facility-with-files.dto';

export class UpdateFacilityWithFilesDto extends PartialType(CreateFacilityWithFilesDto) {}

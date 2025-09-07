import { Module } from '@nestjs/common';
import { AdminService } from './admin.service';
import { AdminController } from './admin.controller';
import { AuthModule } from '../auth/auth.module';
import { UsersModule } from '../users/users.module';
import { FacilityModule } from '../facility/facility.module';

@Module({
  imports: [AuthModule, UsersModule, FacilityModule],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}

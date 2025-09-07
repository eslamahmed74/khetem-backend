import { ForbiddenException, Injectable } from '@nestjs/common';
import { AdminLoginDto } from './dto/admin-login.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UsersQueryDto } from './dto/users-query.dto';
import { FacilitiesQueryDto } from './dto/facilities-query.dto';
import { AuthService } from '../auth/auth.service';
import { UsersService } from '../users/users.service';
import { FacilityService } from '../facility/facility.service';
import { UserRole } from '../users/user.entity';

@Injectable()
export class AdminService {
    constructor(
        private readonly authService: AuthService,
        private readonly usersService: UsersService,
        private readonly facilityService: FacilityService,
    ) {}

    async login(adminLoginDto: AdminLoginDto) {
        const user = await this.authService.validateUserByName(
            adminLoginDto.userName,
            adminLoginDto.password,
        );

        if (user.role !== UserRole.ADMIN) {
            throw new ForbiddenException('Only admins can login here');
        }

        return this.authService.loginByName(adminLoginDto.userName, adminLoginDto.password);
    }

    // User management methods
    async createUser(createUserDto: CreateUserDto) {
        return this.usersService.createByAdmin(createUserDto);
    }

    async updateUser(id: string, updateUserDto: UpdateUserDto) {
        return this.usersService.updateByAdmin(id, updateUserDto);
    }

    async blockUser(id: string) {
        return this.usersService.blockUser(id);
    }

    async unblockUser(id: string) {
        return this.usersService.unblockUser(id);
    }

    async getUsersStatistics() {
        return this.usersService.getUsersStatistics();
    }

    async getAllUsers(query: UsersQueryDto) {
        return this.usersService.findAllWithPagination(query);
    }

    async getUserDetails(id: string) {
        return this.usersService.findById(id);
    }

    // Facility management methods
    async getFacilitiesStatistics() {
        return this.facilityService.getFacilitiesStatistics();
    }

    async getAllFacilities(query: FacilitiesQueryDto) {
        return this.facilityService.findAllWithPagination(query);
    }

    async getFacilityDetails(id: string) {
        return this.facilityService.getFacilityDetails(id);
    }

    async toggleFacilityActive(id: string): Promise<any> {
        return this.facilityService.toggleActive(id);
    }

    async createFacility(createFacilityDto: any): Promise<any> {
        return this.facilityService.create(createFacilityDto);
    }

    async updateFacility(id: string, updateFacilityDto: any): Promise<any> {
        return this.facilityService.update(id, updateFacilityDto);
    }

    async approveFacility(id: string): Promise<any> {
        const facility = await this.facilityService.findOne(id);
        return this.facilityService.update(id, { isActive: true, status: 'نشطة' });
    }

    async rejectFacility(id: string): Promise<any> {
        const facility = await this.facilityService.findOne(id);
        return this.facilityService.update(id, { isActive: false, status: 'مرفوضة' });
    }

    async deleteFacility(id: string): Promise<any> {
        return this.facilityService.remove(id);
    }

    // Debug methods
    async findById(id: string): Promise<any> {
        return this.usersService.findById(id);
    }

    async findAll(): Promise<any[]> {
        return this.usersService.findAll();
    }
}

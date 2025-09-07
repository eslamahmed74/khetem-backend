import { Body, Controller, Post, Get, Put, Delete, Param, Query, UseGuards, Request, NotFoundException } from '@nestjs/common';
import { AdminService } from './admin.service';
import { AdminLoginDto } from './dto/admin-login.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UsersQueryDto } from './dto/users-query.dto';
import { FacilitiesQueryDto } from './dto/facilities-query.dto';
import { AdminGuard } from '../auth/guards/admin.guard';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Post("login")
  login(@Body() adminLoginDto: AdminLoginDto){
    return this.adminService.login(adminLoginDto);
  }

  // Debug endpoint to test JWT token
  @UseGuards(JwtAuthGuard)
  @Get('debug-token')
  debugToken(@Request() req) {
    return {
      message: 'JWT token is valid',
      user: req.user,
      headers: req.headers
    };
  }

  @Get('debug-user/:id')
  @UseGuards(AdminGuard)
  async debugUser(@Param('id') id: string) {
    const user = await this.adminService.findById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    
    return {
      message: 'User debug info',
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        role: user.role,
        isActive: user.isActive,
        isVerified: user.isVerified,
        isBlocked: user.isBlocked,
        status: user.isBlocked ? 'محظور' : (user.isActive ? 'نشط' : 'غير نشط'),
        statusEn: user.isBlocked ? 'Blocked' : (user.isActive ? 'Active' : 'Inactive'),
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      },
      timestamp: new Date().toISOString()
    };
  }

  @Get('debug-all-users')
  @UseGuards(AdminGuard)
  async debugAllUsers() {
    const users = await this.adminService.findAll();
    
    const usersWithStatus = users.map(user => ({
      id: user.id,
      name: user.name,
      phone: user.phone,
      role: user.role,
      isActive: user.isActive,
      isVerified: user.isVerified,
      isBlocked: user.isBlocked,
      status: user.isBlocked ? 'محظور' : (user.isActive ? 'نشط' : 'غير نشط'),
      statusEn: user.isBlocked ? 'Blocked' : (user.isActive ? 'Active' : 'Inactive')
    }));
    
    return {
      message: 'All users debug info',
      totalUsers: users.length,
      users: usersWithStatus,
      timestamp: new Date().toISOString()
    };
  }

  // User Management Endpoints
  @UseGuards(AdminGuard)
  @Post('users')
  createUser(@Body() createUserDto: CreateUserDto) {
    return this.adminService.createUser(createUserDto);
  }

  @UseGuards(AdminGuard)
  @Put('users/:id')
  updateUser(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.adminService.updateUser(id, updateUserDto);
  }

  @UseGuards(AdminGuard)
  @Post('users/:id/block')
  blockUser(@Param('id') id: string) {
    return this.adminService.blockUser(id);
  }

  @UseGuards(AdminGuard)
  @Post('users/:id/unblock')
  unblockUser(@Param('id') id: string) {
    return this.adminService.unblockUser(id);
  }

  @UseGuards(AdminGuard)
  @Get('users/statistics')
  getUsersStatistics() {
    return this.adminService.getUsersStatistics();
  }

  @UseGuards(AdminGuard)
  @Get('users/:id')
  getUserDetails(@Param('id') id: string) {
    return this.adminService.getUserDetails(id);
  }

  @UseGuards(AdminGuard)
  @Get('users')
  getAllUsers(@Query() query: UsersQueryDto) {
    return this.adminService.getAllUsers(query);
  }

  // Facility Management Endpoints
  @UseGuards(AdminGuard)
  @Get('facilities/statistics')
  getFacilitiesStatistics() {
    return this.adminService.getFacilitiesStatistics();
  }

  @UseGuards(AdminGuard)
  @Get('facilities')
  getAllFacilities(@Query() query: FacilitiesQueryDto) {
    return this.adminService.getAllFacilities(query);
  }

  @UseGuards(AdminGuard)
  @Get('facilities/:id')
  getFacilityDetails(@Param('id') id: string) {
    return this.adminService.getFacilityDetails(id);
  }

  @UseGuards(AdminGuard)
  @Post('facilities/:id/toggle-active')
  toggleFacilityActive(@Param('id') id: string) {
    return this.adminService.toggleFacilityActive(id);
  }

  @UseGuards(AdminGuard)
  @Post('facilities')
  createFacility(@Body() createFacilityDto: any) {
    return this.adminService.createFacility(createFacilityDto);
  }

  @UseGuards(AdminGuard)
  @Put('facilities/:id')
  updateFacility(@Param('id') id: string, @Body() updateFacilityDto: any) {
    return this.adminService.updateFacility(id, updateFacilityDto);
  }

  @UseGuards(AdminGuard)
  @Post('facilities/:id/approve')
  approveFacility(@Param('id') id: string) {
    return this.adminService.approveFacility(id);
  }

  @UseGuards(AdminGuard)
  @Post('facilities/:id/reject')
  rejectFacility(@Param('id') id: string) {
    return this.adminService.rejectFacility(id);
  }

  @UseGuards(AdminGuard)
  @Delete('facilities/:id')
  deleteFacility(@Param('id') id: string) {
    return this.adminService.deleteFacility(id);
  }
}

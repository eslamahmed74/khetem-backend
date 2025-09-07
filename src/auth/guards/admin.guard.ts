import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { JwtAuthGuard } from './jwt-auth.guard';
import { UserRole } from '../../users/user.entity';

@Injectable()
export class AdminGuard extends JwtAuthGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    // First, authenticate the user
    const isAuthenticated = await super.canActivate(context);
    if (!isAuthenticated) {
      return false;
    }

    // Then check if the user has admin role
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    // Debug logging
    console.log('AdminGuard - User object:', user);
    console.log('AdminGuard - User role:', user?.role);
    console.log('AdminGuard - Expected role:', UserRole.ADMIN);

    if (!user) {
      throw new ForbiddenException('User object not found in request');
    }

    if (!user.role) {
      throw new ForbiddenException('User role not found in JWT token');
    }

    if (user.role !== UserRole.ADMIN) {
      throw new ForbiddenException(`Access denied. Admin role required. Current role: ${user.role}`);
    }

    return true;
  }
}

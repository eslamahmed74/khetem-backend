import { Injectable, UnauthorizedException, ConflictException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { User } from '../users/user.entity';
import { SignupDto } from './dto/signup.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  private accessTokenTTL = '15m';
  private refreshTokenTTL = '7d';

  private getAccessSecret() {
    const secret = process.env.JWT_ACCESS_SECRET;
    if (!secret) throw new Error('JWT_ACCESS_SECRET is not set');
    return secret;
  }

  private getRefreshSecret() {
    const secret = process.env.JWT_REFRESH_SECRET;
    if (!secret) throw new Error('JWT_REFRESH_SECRET is not set');
    return secret;
  }

  private async signTokens(user: User) {
    const payload = { 
      sub: user.id, 
      phone: user.phone,
      role: user.role 
    };

    const accessToken = await this.jwtService.signAsync(payload, {
      secret: this.getAccessSecret(),
      expiresIn: this.accessTokenTTL,
    });

    const refreshToken = await this.jwtService.signAsync(payload, {
      secret: this.getRefreshSecret(),
      expiresIn: this.refreshTokenTTL,
    });

    return { accessToken, refreshToken };
  }

  async signup(dto:SignupDto) {
    const existing = await this.usersService.findByPhone(dto.phone);
    if (existing) {
      throw new BadRequestException('Phone number already exists');
    }

    const hashed = await bcrypt.hash(dto.password, 10);
    const user = await this.usersService.create(dto, hashed);

    const tokens = await this.signTokens(user);
    const hashedRefresh = await bcrypt.hash(tokens.refreshToken, 10);
    await this.usersService.setHashedRefreshToken(user.id, hashedRefresh);

    return tokens;
  }

  async validateUser(phone: string, password: string): Promise<User> {
    const user = await this.usersService.findByPhone(phone);
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) throw new UnauthorizedException('Invalid credentials');

    return user;
  }

  async validateUserByName(name: string, password: string): Promise<User> {
    const user = await this.usersService.findByName(name);
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) throw new UnauthorizedException('Invalid credentials');

    return user;
  }

  async login(phone: string, password: string) {
    const user = await this.validateUser(phone, password);

    const tokens = await this.signTokens(user);
    const hashedRefresh = await bcrypt.hash(tokens.refreshToken, 10);
    await this.usersService.setHashedRefreshToken(user.id, hashedRefresh);

    return tokens;
  }

  async loginByName(name: string, password: string) {
    const user = await this.validateUserByName(name, password);

    const tokens = await this.signTokens(user);
    const hashedRefresh = await bcrypt.hash(tokens.refreshToken, 10);
    await this.usersService.setHashedRefreshToken(user.id, hashedRefresh);

    return tokens;
  }

  async refresh(userId: string, refreshToken: string) {
    const user = await this.usersService.findById(userId);
    if (!user || !user.hashedRefreshToken) throw new UnauthorizedException();

    const valid = await bcrypt.compare(refreshToken, user.hashedRefreshToken);
    if (!valid) throw new UnauthorizedException();

    const tokens = await this.signTokens(user);
    const hashedRefresh = await bcrypt.hash(tokens.refreshToken, 10);
    await this.usersService.setHashedRefreshToken(user.id, hashedRefresh);

    return tokens;
  }

  async logout(userId: string) {
    await this.usersService.setHashedRefreshToken(userId, null);
    return { success: true };
  }
}

import {
  BadRequestException,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { compare, hash } from 'bcrypt';
import { UsersService } from '../users/users.service';
import type { AuthData, AuthResponse, JwtPayload } from './auth.types';
import { LoginDto } from './dto/login.dto';
import { SignupDto } from './dto/signup.dto';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly tokenTtlSeconds: number;

  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    config: ConfigService,
  ) {
    this.tokenTtlSeconds = config.getOrThrow<number>('JWT_EXPIRES_IN_SECONDS');
  }

  async signup(dto: SignupDto): Promise<AuthResponse> {
    if (Buffer.byteLength(dto.password, 'utf8') > 72) {
      this.logger.warn(
        JSON.stringify({
          event: 'auth_signup_rejected',
          reason: 'password_exceeds_72_bytes',
        }),
      );
      throw new BadRequestException(
        'password must not exceed 72 bytes when encoded as UTF-8',
      );
    }

    const passwordHash = await hash(dto.password, 12);
    const user = await this.usersService.create(
      dto.name,
      dto.email,
      passwordHash,
    );
    this.logger.log(
      JSON.stringify({
        event: 'auth_signup_success',
        userId: user.id,
      }),
    );

    return {
      success: true,
      message: 'Signup successful',
      data: await this.createAuthData(user),
    };
  }

  async login(dto: LoginDto): Promise<AuthResponse> {
    if (Buffer.byteLength(dto.password, 'utf8') > 72) {
      this.logger.warn(
        JSON.stringify({
          event: 'auth_signin_failed',
          reason: 'password_exceeds_72_bytes',
        }),
      );
      throw new UnauthorizedException('Invalid email or password');
    }

    const user = await this.usersService.findByEmailForAuthentication(
      dto.email,
    );
    if (!user || !(await compare(dto.password, user.password))) {
      this.logger.warn(
        JSON.stringify({
          event: 'auth_signin_failed',
          reason: user ? 'invalid_password' : 'user_not_found',
        }),
      );
      throw new UnauthorizedException('Invalid email or password');
    }

    const userId = user._id.toString();
    this.logger.log(
      JSON.stringify({
        event: 'auth_signin_success',
        userId,
      }),
    );

    return {
      success: true,
      message: 'Login successful',
      data: await this.createAuthData({
        id: userId,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      }),
    };
  }

  private async createAuthData(user: {
    id: string;
    email: string;
    name: string;
    createdAt: Date;
    updatedAt: Date;
  }): Promise<AuthData> {
    const accessToken = await this.jwtService.signAsync({
      email: user.email,
      sub: user.id,
      type: 'access',
    } satisfies JwtPayload);

    return {
      accessToken,
      tokenType: 'Bearer',
      expiresIn: this.tokenTtlSeconds,
      user,
    };
  }
}

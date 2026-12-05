import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import type { Request } from 'express';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UserProfile } from '../../common/interfaces/user-profile.interface';
import { UsersService } from '../../users/users.service';
import { JwtPayload } from '../auth.types';

export const ACCESS_TOKEN_COOKIE_NAME = 'access_token';

export function extractAccessTokenFromCookie(request: Request): string | null {
  const cookies: unknown = request?.cookies;
  if (
    typeof cookies === 'object' &&
    cookies !== null &&
    ACCESS_TOKEN_COOKIE_NAME in cookies
  ) {
    const token = (cookies as Record<string, unknown>)[ACCESS_TOKEN_COOKIE_NAME];
    return typeof token === 'string' && token.length > 0 ? token : null;
  }

  return null;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    config: ConfigService,
    private readonly usersService: UsersService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        extractAccessTokenFromCookie,
        ExtractJwt.fromAuthHeaderAsBearerToken(),
      ]),
      ignoreExpiration: false,
      secretOrKey: config.getOrThrow<string>('JWT_SECRET'),
    });
  }

  async validate(payload: JwtPayload): Promise<UserProfile> {
    if (
      !payload ||
      typeof payload.sub !== 'string' ||
      (payload.type !== undefined && payload.type !== 'access')
    ) {
      throw new UnauthorizedException();
    }

    const user = await this.usersService.findById(payload.sub);
    if (!user) {
      throw new UnauthorizedException();
    }

    return user;
  }
}

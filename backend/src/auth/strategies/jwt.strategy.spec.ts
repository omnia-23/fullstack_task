import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import type { Request } from 'express';
import { UsersService } from '../../users/users.service';
import type { UserProfile } from '../../common/interfaces/user-profile.interface';
import { JwtPayload } from '../auth.types';
import {
  ACCESS_TOKEN_COOKIE_NAME,
  extractAccessTokenFromCookie,
  JwtStrategy,
} from './jwt.strategy';

describe('JwtStrategy', () => {
  let strategy: JwtStrategy;
  const usersService = {
    findById: jest.fn(),
  };
  const profile: UserProfile = {
    id: '507f1f77bcf86cd799439011',
    name: 'Ada',
    email: 'ada@example.com',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    usersService.findById.mockReset();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JwtStrategy,
        { provide: UsersService, useValue: usersService },
        {
          provide: ConfigService,
          useValue: { getOrThrow: () => 'a-test-secret-longer-than-32-characters' },
        },
      ],
    }).compile();

    strategy = module.get(JwtStrategy);
  });

  it('loads the current user from the token subject', async () => {
    usersService.findById.mockResolvedValue(profile);

    await expect(
      strategy.validate({
        sub: profile.id,
        email: profile.email,
        type: 'access',
      } satisfies JwtPayload),
    ).resolves.toEqual(profile);
    expect(usersService.findById).toHaveBeenCalledWith(profile.id);
  });

  it('rejects a token when its user no longer exists', async () => {
    usersService.findById.mockResolvedValue(null);

    await expect(
      strategy.validate({
        sub: profile.id,
        email: profile.email,
        type: 'access',
      }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('rejects non-access tokens when token type is provided', async () => {
    await expect(
      strategy.validate({
        sub: profile.id,
        email: profile.email,
        type: 'refresh',
      }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    expect(usersService.findById).not.toHaveBeenCalled();
  });

  it('extracts access_token from request cookies', () => {
    const request = {
      cookies: { [ACCESS_TOKEN_COOKIE_NAME]: 'cookie-jwt' },
    } as unknown as Request;

    expect(extractAccessTokenFromCookie(request)).toBe('cookie-jwt');
    expect(extractAccessTokenFromCookie({} as Request)).toBeNull();
  });
});

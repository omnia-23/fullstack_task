import { Test, TestingModule } from '@nestjs/testing';
import type { Response } from 'express';
import type { AuthenticatedRequest } from '../common/interfaces/authenticated-request.interface';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { ACCESS_TOKEN_COOKIE_NAME } from './strategies/jwt.strategy';

describe('AuthController', () => {
  let controller: AuthController;
  const authService = {
    signup: jest.fn(),
    login: jest.fn(),
  };

  const userProfile = {
    id: 'user-id',
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-01T00:00:00.000Z'),
  };

  beforeEach(async () => {
    authService.signup.mockReset();
    authService.login.mockReset();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: authService }],
    }).compile();

    controller = module.get(AuthController);
  });

  it('sets an HttpOnly cookie on signup and omits the raw token from JSON', async () => {
    const response = { cookie: jest.fn() } as unknown as Response;
    authService.signup.mockResolvedValue({
      success: true,
      message: 'Signup successful',
      data: {
        accessToken: 'jwt-token',
        tokenType: 'Bearer',
        expiresIn: 900,
        user: userProfile,
      },
    });

    const result = await controller.signup(
      {
        name: 'Ada Lovelace',
        email: 'ada@example.com',
        password: 'Password1!',
      },
      response,
    );

    expect(response.cookie).toHaveBeenCalledWith(
      ACCESS_TOKEN_COOKIE_NAME,
      'jwt-token',
      expect.objectContaining({
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        maxAge: 900_000,
      }),
    );
    expect(result).toEqual({
      success: true,
      message: 'Signup successful',
      data: { user: userProfile },
    });
  });

  it('sets an HttpOnly cookie on signin and omits the raw token from JSON', async () => {
    const response = { cookie: jest.fn() } as unknown as Response;
    authService.login.mockResolvedValue({
      success: true,
      message: 'Login successful',
      data: {
        accessToken: 'jwt-token',
        tokenType: 'Bearer',
        expiresIn: 900,
        user: userProfile,
      },
    });

    const result = await controller.signin(
      { email: 'ada@example.com', password: 'Password1!' },
      response,
    );

    expect(response.cookie).toHaveBeenCalledWith(
      ACCESS_TOKEN_COOKIE_NAME,
      'jwt-token',
      expect.objectContaining({
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        maxAge: 900_000,
      }),
    );
    expect(result).toEqual({
      success: true,
      message: 'Login successful',
      data: { user: userProfile },
    });
  });

  it('clears the access_token cookie on logout', () => {
    const response = { clearCookie: jest.fn() } as unknown as Response;

    const result = controller.logout(response);

    expect(response.clearCookie).toHaveBeenCalledWith(
      ACCESS_TOKEN_COOKIE_NAME,
      expect.objectContaining({
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
      }),
    );
    expect(result).toEqual({
      success: true,
      message: 'Logout successful',
    });
  });

  it('returns the authenticated user profile on me()', () => {
    const request = { user: userProfile } as unknown as AuthenticatedRequest;

    expect(controller.me(request)).toEqual({
      success: true,
      message: 'Authenticated user retrieved',
      data: { user: userProfile },
    });
  });
});

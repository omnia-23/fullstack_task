import { BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { compare, hash } from 'bcrypt';
import { UsersService } from '../users/users.service';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';

describe('AuthService', () => {
  let service: AuthService;
  const usersService = {
    create: jest.fn(),
    findByEmailForAuthentication: jest.fn(),
  };
  const jwtService = {
    signAsync: jest.fn(),
  };

  beforeEach(async () => {
    usersService.create.mockReset();
    usersService.findByEmailForAuthentication.mockReset();
    jwtService.signAsync.mockReset().mockResolvedValue('signed-token');
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: usersService },
        { provide: JwtService, useValue: jwtService },
        {
          provide: ConfigService,
          useValue: { getOrThrow: () => 900 },
        },
      ],
    }).compile();

    service = module.get(AuthService);
  });

  it('hashes the password and returns only the saved user profile', async () => {
    const profile = {
      id: 'user-id',
      name: 'Ada',
      email: 'ada@example.com',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    usersService.create.mockResolvedValue(profile);

    const result = await service.signup({
      name: 'Ada',
      email: 'ada@example.com',
      password: 'Password1!',
    });

    const [, , passwordHash] = usersService.create.mock.calls[0];
    expect(await compare('Password1!', passwordHash)).toBe(true);
    expect(jwtService.signAsync).toHaveBeenCalledWith({
      email: profile.email,
      sub: profile.id,
      type: 'access',
    });
    expect(result).toEqual({
      success: true,
      message: 'Signup successful',
      data: {
        accessToken: 'signed-token',
        tokenType: 'Bearer',
        expiresIn: 900,
        user: profile,
      },
    });
    expect(result.data.user).not.toHaveProperty('password');
    expect(result.data.user).not.toHaveProperty('passwordHash');
  });

  it('authenticates a user and returns the shared success envelope', async () => {
    const passwordHash = await hash('Password1!', 4);
    const user = {
      _id: { toString: () => 'user-id' },
      name: 'Ada',
      email: 'ada@example.com',
      password: passwordHash,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    usersService.findByEmailForAuthentication.mockResolvedValue(user);

    const result = await service.login({
      email: 'ada@example.com',
      password: 'Password1!',
    } satisfies LoginDto);

    expect(usersService.findByEmailForAuthentication).toHaveBeenCalledWith(
      'ada@example.com',
    );
    expect(jwtService.signAsync).toHaveBeenCalledWith({
      email: user.email,
      sub: 'user-id',
      type: 'access',
    });
    expect(result).toEqual({
      success: true,
      message: 'Login successful',
      data: {
        accessToken: 'signed-token',
        tokenType: 'Bearer',
        expiresIn: 900,
        user: {
          id: 'user-id',
          name: 'Ada',
          email: 'ada@example.com',
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        },
      },
    });
    expect(result.data.user).not.toHaveProperty('password');
  });

  it('returns the same unauthorized error for unknown email and wrong password', async () => {
    usersService.findByEmailForAuthentication.mockResolvedValue(null);
    await expect(
      service.login({ email: 'unknown@example.com', password: 'Password1!' }),
    ).rejects.toMatchObject({ status: 401 });

    usersService.findByEmailForAuthentication.mockResolvedValue({
      password: await hash('CorrectPassword1!', 4),
    });
    await expect(
      service.login({ email: 'ada@example.com', password: 'WrongPassword1!' }),
    ).rejects.toMatchObject({ status: 401 });
  });

  it('rejects passwords that exceed bcrypt’s UTF-8 byte limit', async () => {
    await expect(
      service.signup({
        name: 'Ada',
        email: 'ada@example.com',
        password: 'é'.repeat(37) + 'A1!',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(usersService.create).not.toHaveBeenCalled();
  });
});

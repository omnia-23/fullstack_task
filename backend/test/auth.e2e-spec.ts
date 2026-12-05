import {
  ConflictException,
  type INestApplication,
  ValidationPipe,
} from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { Test, type TestingModule } from '@nestjs/testing';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import type { App } from 'supertest/types';
import { AuthController } from '../src/auth/auth.controller';
import { AuthService } from '../src/auth/auth.service';
import { JwtAuthGuard } from '../src/auth/guards/jwt-auth.guard';
import { JwtStrategy } from '../src/auth/strategies/jwt.strategy';
import { HttpExceptionFilter } from '../src/common/filters/http-exception.filter';
import type { UserProfile } from '../src/common/interfaces/user-profile.interface';
import { UsersService } from '../src/users/users.service';

interface StoredUser extends UserProfile {
  password: string;
}

describe('AuthController (e2e)', () => {
  let app: INestApplication<App>;
  const usersByEmail = new Map<string, StoredUser>();
  const usersById = new Map<string, StoredUser>();
  let idCounter = 1;

  const usersServiceStub = {
    async create(
      name: string,
      email: string,
      passwordHash: string,
    ): Promise<UserProfile> {
      const normalizedEmail = email.trim().toLowerCase();
      if (usersByEmail.has(normalizedEmail)) {
        throw new ConflictException(
          'An account with this email already exists',
        );
      }

      const now = new Date();
      const record: StoredUser = {
        id: `user-${idCounter++}`,
        name: name.trim(),
        email: normalizedEmail,
        password: passwordHash,
        createdAt: now,
        updatedAt: now,
      };
      usersByEmail.set(normalizedEmail, record);
      usersById.set(record.id, record);

      return {
        id: record.id,
        name: record.name,
        email: record.email,
        createdAt: record.createdAt,
        updatedAt: record.updatedAt,
      };
    },

    async findById(id: string): Promise<UserProfile | null> {
      const record = usersById.get(id);
      if (!record) {
        return null;
      }

      return {
        id: record.id,
        name: record.name,
        email: record.email,
        createdAt: record.createdAt,
        updatedAt: record.updatedAt,
      };
    },

    async findByEmailForAuthentication(email: string) {
      const record = usersByEmail.get(email.trim().toLowerCase());
      if (!record) {
        return null;
      }

      return {
        _id: { toString: () => record.id },
        name: record.name,
        email: record.email,
        password: record.password,
        createdAt: record.createdAt,
        updatedAt: record.updatedAt,
      };
    },
  };

  beforeEach(async () => {
    usersByEmail.clear();
    usersById.clear();
    idCounter = 1;

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          ignoreEnvFile: true,
          load: [
            () => ({
              JWT_SECRET: 'test-jwt-secret-longer-than-32-characters',
              JWT_EXPIRES_IN_SECONDS: 900,
            }),
          ],
        }),
        PassportModule.register({ defaultStrategy: 'jwt' }),
        JwtModule.registerAsync({
          inject: [ConfigService],
          useFactory: (config: ConfigService) => ({
            secret: config.getOrThrow<string>('JWT_SECRET'),
            signOptions: {
              expiresIn: config.getOrThrow<number>('JWT_EXPIRES_IN_SECONDS'),
            },
          }),
        }),
      ],
      controllers: [AuthController],
      providers: [
        AuthService,
        JwtStrategy,
        JwtAuthGuard,
        { provide: UsersService, useValue: usersServiceStub },
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.use(cookieParser());
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    app.useGlobalFilters(new HttpExceptionFilter());
    app.setGlobalPrefix('api/v1');
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('rejects unauthenticated /auth/me requests with 401 status and message', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .expect(401);

    expect(res.body).toEqual({
      status: 401,
      message: 'Unauthorized',
    });
  });

  it('supports signup -> /me -> logout -> signin with HttpOnly access_token cookies', async () => {
    const agent = request.agent(app.getHttpServer());

    const signupRes = await agent
      .post('/api/v1/auth/signup')
      .send({
        name: 'Ada Lovelace',
        email: 'ada@example.com',
        password: 'Password1!',
      })
      .expect(201);

    expect(signupRes.body).toMatchObject({
      success: true,
      message: 'Signup successful',
      data: {
        user: {
          name: 'Ada Lovelace',
          email: 'ada@example.com',
        },
      },
    });
    expect(signupRes.body.data.accessToken).toBeUndefined();

    const signupCookies = signupRes.headers['set-cookie'];
    expect(Array.isArray(signupCookies)).toBe(true);
    expect(signupCookies[0]).toContain('access_token=');
    expect(signupCookies[0]).toContain('HttpOnly');

    const meRes = await agent.get('/api/v1/auth/me').expect(200);
    expect(meRes.body).toMatchObject({
      success: true,
      data: {
        user: {
          name: 'Ada Lovelace',
          email: 'ada@example.com',
        },
      },
    });

    await agent.post('/api/v1/auth/logout').expect(200);

    await agent.get('/api/v1/auth/me').expect(401);

    const signinRes = await agent
      .post('/api/v1/auth/signin')
      .send({
        email: 'ada@example.com',
        password: 'Password1!',
      })
      .expect(200);

    expect(signinRes.body).toMatchObject({
      success: true,
      data: {
        user: {
          email: 'ada@example.com',
        },
      },
    });

    await agent.get('/api/v1/auth/me').expect(200);
  });

  it('returns 409 on duplicate signup, 400 on invalid fields, and 401 on wrong password', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/auth/signup')
      .send({
        name: 'Ada Lovelace',
        email: 'ada@example.com',
        password: 'Password1!',
      })
      .expect(201);

    await request(app.getHttpServer())
      .post('/api/v1/auth/signup')
      .send({
        name: 'Ada Lovelace',
        email: 'ada@example.com',
        password: 'Password1!',
      })
      .expect(409);

    await request(app.getHttpServer())
      .post('/api/v1/auth/signup')
      .send({
        name: 'Ad',
        email: 'invalid-email',
        password: 'weak',
        confirmPassword: 'weak',
      })
      .expect(400);

    await request(app.getHttpServer())
      .post('/api/v1/auth/signin')
      .send({
        email: 'ada@example.com',
        password: 'WrongPassword1!',
      })
      .expect(401);
  });
});

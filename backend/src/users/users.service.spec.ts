import { ConflictException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { UsersRepository } from './repositories/users.repository';
import { UsersService } from './users.service';

describe('UsersService', () => {
  let service: UsersService;
  const usersRepository = {
    create: jest.fn(),
    findById: jest.fn(),
    findByEmailForAuthentication: jest.fn(),
  };

  beforeEach(async () => {
    usersRepository.create.mockReset();
    usersRepository.findById.mockReset();
    usersRepository.findByEmailForAuthentication.mockReset();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: UsersRepository, useValue: usersRepository },
      ],
    }).compile();

    service = module.get(UsersService);
  });

  it('persists normalized user data and returns a safe profile', async () => {
    const createdAt = new Date();
    const updatedAt = new Date();
    usersRepository.create.mockResolvedValue({
      _id: { toString: () => 'user-id' },
      name: 'Ada',
      email: 'ada@example.com',
      password: 'secret-hash',
      createdAt,
      updatedAt,
    });

    const result = await service.create(
      ' Ada ',
      ' ADA@example.com ',
      'secret-hash',
    );

    expect(usersRepository.create).toHaveBeenCalledWith({
      name: 'Ada',
      email: 'ada@example.com',
      password: 'secret-hash',
    });
    expect(result).toEqual({
      id: 'user-id',
      name: 'Ada',
      email: 'ada@example.com',
      createdAt,
      updatedAt,
    });
    expect(result).not.toHaveProperty('passwordHash');
  });

  it('translates MongoDB duplicate-key errors to a conflict', async () => {
    usersRepository.create.mockRejectedValue({ code: 11000 });

    await expect(
      service.create('Ada', 'ada@example.com', 'secret-hash'),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('selects the hidden password only for authentication lookup', async () => {
    const document = { password: 'hashed-password' };
    usersRepository.findByEmailForAuthentication.mockResolvedValue(document);

    await expect(
      service.findByEmailForAuthentication(' ADA@example.com '),
    ).resolves.toBe(document);
    expect(usersRepository.findByEmailForAuthentication).toHaveBeenCalledWith(
      ' ADA@example.com ',
    );
  });
});

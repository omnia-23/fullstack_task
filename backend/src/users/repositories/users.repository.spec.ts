import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { User } from '../schemas/user.schema';
import { UsersRepository } from './users.repository';

describe('UsersRepository', () => {
  let repository: UsersRepository;
  const userModel = Object.assign(jest.fn(), {
    findById: jest.fn(),
    findOne: jest.fn(),
  });

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersRepository,
        { provide: getModelToken(User.name), useValue: userModel },
      ],
    }).compile();

    repository = module.get(UsersRepository);
  });

  it('uses the base repository to create records', async () => {
    const document = { _id: 'user-id', save: jest.fn() };
    document.save.mockResolvedValue(undefined);
    userModel.mockImplementation(() => document);

    await expect(repository.create({ email: 'ada@example.com' })).resolves.toBe(
      document,
    );
    expect(userModel).toHaveBeenCalledWith({ email: 'ada@example.com' });
    expect(document.save).toHaveBeenCalled();
  });

  it('selects the password hash only for authentication lookup', async () => {
    const document = { password: 'stored-hash' };
    const exec = jest.fn().mockResolvedValue(document);
    const select = jest.fn().mockReturnValue({ exec });
    userModel.findOne.mockReturnValue({ select });

    await expect(
      repository.findByEmailForAuthentication(' ADA@example.com '),
    ).resolves.toBe(document);
    expect(userModel.findOne).toHaveBeenCalledWith({
      email: 'ada@example.com',
    });
    expect(select).toHaveBeenCalledWith('+password');
  });

  it('does not query Mongoose for invalid document IDs', async () => {
    await expect(
      repository.findById({ id: 'not-an-object-id' }),
    ).resolves.toBeNull();
    expect(userModel.findById).not.toHaveBeenCalled();
  });
});

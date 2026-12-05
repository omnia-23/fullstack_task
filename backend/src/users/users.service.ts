import { ConflictException, Injectable } from '@nestjs/common';
import { UserProfile } from '../common/interfaces/user-profile.interface';
import { BaseService } from '../common/services/base.service';
import { User, UserDocument } from './schemas/user.schema';
import { UsersRepository } from './repositories/users.repository';

@Injectable()
export class UsersService extends BaseService<User> {
  constructor(private readonly usersRepository: UsersRepository) {
    super(usersRepository);
  }

  async create(
    name: string,
    email: string,
    passwordHash: string,
  ): Promise<UserProfile> {
    try {
      const user = await this.createRecord({
        name: name.trim(),
        email: this.normalizeEmail(email),
        password: passwordHash,
      });

      return this.toProfile(user);
    } catch (error: unknown) {
      if (this.isDuplicateKeyError(error)) {
        throw new ConflictException(
          'An account with this email already exists',
        );
      }
      throw error;
    }
  }

  async findById(id: string): Promise<UserProfile | null> {
    const user = await this.findRecordById(id);
    return user ? this.toProfile(user) : null;
  }

  findByEmailForAuthentication(email: string): Promise<UserDocument | null> {
    return this.usersRepository.findByEmailForAuthentication(email);
  }

  private normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
  }

  private isDuplicateKeyError(error: unknown): boolean {
    return (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 11000
    );
  }

  private toProfile(user: UserDocument): UserProfile {
    return {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}

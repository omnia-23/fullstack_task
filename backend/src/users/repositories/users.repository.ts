import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { BaseRepository } from '../../common/repositories/base.repository';
import { User, UserDocument } from '../schemas/user.schema';

@Injectable()
export class UsersRepository extends BaseRepository<User> {
  constructor(@InjectModel(User.name) userModel: Model<User>) {
    super(userModel);
  }

  findByEmailForAuthentication(email: string): Promise<UserDocument | null> {
    return this.model
      .findOne({ email: this.normalizeEmail(email) })
      .select('+password')
      .exec();
  }

  private normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
  }
}

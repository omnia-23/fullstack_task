import type { Request } from 'express';
import type { UserProfile } from './user-profile.interface';

export interface AuthenticatedRequest extends Request {
  user: UserProfile;
}

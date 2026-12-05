import { UserProfile } from '../common/interfaces/user-profile.interface';

export interface ApiResponse<T> {
  success: true;
  message: string;
  data: T;
}

export interface AuthData {
  accessToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
  user: UserProfile;
}

export type AuthResponse = ApiResponse<AuthData>;

export interface AuthUserData {
  user: UserProfile;
}

export type AuthUserResponse = ApiResponse<AuthUserData>;

export interface LogoutResponse {
  success: true;
  message: string;
}

export interface JwtPayload {
  email: string;
  sub: string;
  type: 'access' | 'refresh';
}

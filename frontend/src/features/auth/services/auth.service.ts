import { apiClient } from '../../../lib/axios'
import type {
  AuthUserResponse,
  LogoutResponse,
  SigninPayload,
  SignupPayload,
  User,
} from '../types/auth.types'

export const authService = {
  async signup(payload: SignupPayload): Promise<User> {
    const response = await apiClient.post<AuthUserResponse>('/auth/signup', payload)
    return response.data.data.user
  },

  async signin(payload: SigninPayload): Promise<User> {
    const response = await apiClient.post<AuthUserResponse>('/auth/signin', payload)
    return response.data.data.user
  },

  async logout(): Promise<void> {
    await apiClient.post<LogoutResponse>('/auth/logout')
  },

  async getCurrentUser(): Promise<User> {
    const response = await apiClient.get<AuthUserResponse>('/auth/me')
    return response.data.data.user
  },
}

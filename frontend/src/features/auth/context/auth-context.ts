import { createContext } from 'react'
import type {
  SigninPayload,
  SignupPayload,
  User,
} from '../types/auth.types'

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated'

export interface AuthContextValue {
  user: User | null
  status: AuthStatus
  isAuthenticated: boolean
  isLoading: boolean
  sessionError: string | null
  clearSessionError: () => void
  signup: (payload: SignupPayload) => Promise<User>
  signin: (payload: SigninPayload) => Promise<User>
  logout: () => Promise<void>
  refreshUser: () => Promise<User | null>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

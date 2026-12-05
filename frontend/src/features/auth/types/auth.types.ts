export interface User {
  id: string
  name: string
  email: string
  createdAt: string
  updatedAt: string
}

export interface SignupPayload {
  name: string
  email: string
  password: string
}

export interface SigninPayload {
  email: string
  password: string
}

export interface ApiSuccessResponse<T> {
  success: true
  message: string
  data: T
}

export interface AuthUserData {
  user: User
}

export type AuthUserResponse = ApiSuccessResponse<AuthUserData>

export interface LogoutResponse {
  success: true
  message: string
}

export interface ApiErrorResponse {
  statusCode: number
  message: string | string[]
  error: string
  timestamp: string
  requestId?: string
  code?: string
  requiresLogin?: boolean
  status?: number
}

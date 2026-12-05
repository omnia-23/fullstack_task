import axios from 'axios'
import {
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { registerUnauthorizedHandler } from '../../../lib/axios'
import { getUserFacingError } from '../../../lib/error-handling'
import { logInfo, logWarn } from '../../../lib/logger'
import { authService } from '../services/auth.service'
import type {
  SigninPayload,
  SignupPayload,
  User,
} from '../types/auth.types'
import { AuthContext, type AuthStatus } from './auth-context'

export interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)
  const [status, setStatus] = useState<AuthStatus>('loading')
  const [sessionError, setSessionError] = useState<string | null>(null)

  const applyAuthenticatedUser = useCallback((authenticatedUser: User) => {
    setUser(authenticatedUser)
    setStatus('authenticated')
    setSessionError(null)
  }, [])

  const clearAuthState = useCallback((nextSessionError: string | null = null) => {
    setUser(null)
    setStatus('unauthenticated')
    setSessionError(nextSessionError)
  }, [])

  const clearSessionError = useCallback(() => {
    setSessionError(null)
  }, [])

  const refreshUser = useCallback(async (): Promise<User | null> => {
    try {
      const currentUser = await authService.getCurrentUser()
      applyAuthenticatedUser(currentUser)
      return currentUser
    } catch (error: unknown) {
      const isUnauthorized =
        axios.isAxiosError(error) && error.response?.status === 401
      clearAuthState(
        isUnauthorized ? null : getUserFacingError(error, 'session'),
      )
      return null
    }
  }, [applyAuthenticatedUser, clearAuthState])

  useEffect(() => {
    let isActive = true

    const restoreSession = async () => {
      try {
        const currentUser = await authService.getCurrentUser()
        if (isActive) {
          applyAuthenticatedUser(currentUser)
          logInfo('auth', 'session_restored', { userId: currentUser.id })
        }
      } catch (error: unknown) {
        if (!isActive) {
          return
        }

        const isUnauthorized =
          axios.isAxiosError(error) && error.response?.status === 401

        if (isUnauthorized) {
          clearAuthState(null)
        } else {
          logWarn('auth', 'session_restore_failed')
          clearAuthState(getUserFacingError(error, 'session'))
        }
      }
    }

    void restoreSession()

    return () => {
      isActive = false
    }
  }, [applyAuthenticatedUser, clearAuthState])

  useEffect(() => {
    return registerUnauthorizedHandler((error) => {
      logWarn('auth', 'session_invalidated', {
        status: error.response?.status,
      })
      clearAuthState(getUserFacingError(error, 'session'))
    })
  }, [clearAuthState])

  const signup = useCallback(
    async (payload: SignupPayload): Promise<User> => {
      setSessionError(null)
      const createdUser = await authService.signup(payload)
      applyAuthenticatedUser(createdUser)
      logInfo('auth', 'signup_success', { userId: createdUser.id })
      return createdUser
    },
    [applyAuthenticatedUser],
  )

  const signin = useCallback(
    async (payload: SigninPayload): Promise<User> => {
      setSessionError(null)
      const authenticatedUser = await authService.signin(payload)
      applyAuthenticatedUser(authenticatedUser)
      logInfo('auth', 'signin_success', { userId: authenticatedUser.id })
      return authenticatedUser
    },
    [applyAuthenticatedUser],
  )

  const logout = useCallback(async (): Promise<void> => {
    try {
      await authService.logout()
      logInfo('auth', 'logout_success')
    } catch (error: unknown) {
      if (!axios.isAxiosError(error) || error.response?.status !== 401) {
        clearAuthState(null)
        throw error
      }
    }

    clearAuthState(null)
  }, [clearAuthState])

  const value = useMemo(
    () => ({
      user,
      status,
      isAuthenticated: status === 'authenticated' && user !== null,
      isLoading: status === 'loading',
      sessionError,
      clearSessionError,
      signup,
      signin,
      logout,
      refreshUser,
    }),
    [
      user,
      status,
      sessionError,
      clearSessionError,
      signup,
      signin,
      logout,
      refreshUser,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

import axios, { type AxiosError } from 'axios'
import { logError } from './logger'

const DEFAULT_API_BASE_URL = 'http://localhost:8000/api/v1'
const AUTH_SESSION_EXCLUDED_PATHS = new Set([
  '/auth/signin',
  '/auth/signup',
  '/auth/me',
  '/auth/logout',
])

function resolveApiBaseUrl(): string {
  const configured = import.meta.env.VITE_API_BASE_URL
  if (typeof configured === 'string' && configured.trim().length > 0) {
    return configured.trim().replace(/\/+$/, '')
  }

  return DEFAULT_API_BASE_URL
}

type UnauthorizedHandler = (error: AxiosError) => void

let unauthorizedHandler: UnauthorizedHandler | null = null

export function registerUnauthorizedHandler(
  handler: UnauthorizedHandler | null,
): () => void {
  unauthorizedHandler = handler

  return () => {
    if (unauthorizedHandler === handler) {
      unauthorizedHandler = null
    }
  }
}

function normalizeRequestPath(url: string | undefined): string {
  if (!url) {
    return ''
  }

  const [path] = url.split('?')
  return path.startsWith('/') ? path : `/${path}`
}

function isExpectedAuthProbeUnauthorized(error: AxiosError): boolean {
  return (
    error.response?.status === 401 &&
    normalizeRequestPath(error.config?.url) === '/auth/me'
  )
}

export const apiClient = axios.create({
  baseURL: resolveApiBaseUrl(),
  withCredentials: true,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
})

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status
      const requestPath = normalizeRequestPath(error.config?.url)

      if (status === 401 && !AUTH_SESSION_EXCLUDED_PATHS.has(requestPath)) {
        unauthorizedHandler?.(error)
      }

      if (!isExpectedAuthProbeUnauthorized(error)) {
        logError('api', error)
      }
    } else {
      logError('api', error)
    }

    return Promise.reject(error)
  },
)

import axios from 'axios'

export type ErrorContext = 'general' | 'signin' | 'signup' | 'session'

function getErrorCode(data: unknown): string | undefined {
  if (
    typeof data === 'object' &&
    data !== null &&
    'code' in data &&
    typeof data.code === 'string'
  ) {
    return data.code
  }

  return undefined
}

function getErrorMessage(data: unknown): string | undefined {
  if (typeof data !== 'object' || data === null || !('message' in data)) {
    return undefined
  }

  return typeof data.message === 'string' ? data.message : undefined
}

function getSafeValidationMessage(data: unknown): string | undefined {
  if (typeof data !== 'object' || data === null || !('message' in data)) {
    return undefined
  }

  const raw = data.message
  const candidate = Array.isArray(raw)
    ? raw.find((item): item is string => typeof item === 'string' && item.trim().length > 0)
    : typeof raw === 'string'
      ? raw
      : undefined

  if (!candidate) {
    return undefined
  }

  const trimmed = candidate.trim()
  if (trimmed.length === 0 || trimmed.length > 160 || /stack|mongo|prisma|sql|exception/i.test(trimmed)) {
    return undefined
  }

  return trimmed
}

export function getUserFacingError(
  error: unknown,
  context: ErrorContext = 'general',
): string {
  if (!axios.isAxiosError(error)) {
    return 'Something went wrong. Please try again.'
  }

  if (error.code === 'ECONNABORTED') {
    return 'The request timed out. Please verify the server is running and try again.'
  }

  if (!error.response) {
    return 'Unable to reach the server. Check your connection and try again.'
  }

  const { status, data } = error.response
  const code = getErrorCode(data)
  const serverMessage = getErrorMessage(data)

  switch (status) {
    case 400:
      return (
        getSafeValidationMessage(data) ??
        'Please check the information you entered and try again.'
      )
    case 401:
      if (context === 'signin') {
        return 'Invalid email or password. Please try again.'
      }
      if (
        code === 'ACCESS_TOKEN_EXPIRED' ||
        serverMessage === 'Access token expired'
      ) {
        return 'Your session has expired. Please sign in again.'
      }
      if (
        code === 'INVALID_ACCESS_TOKEN' ||
        serverMessage === 'Invalid access token'
      ) {
        return 'Your session is invalid. Please sign in again.'
      }
      return context === 'session'
        ? 'Your session is no longer valid. Please sign in again.'
        : 'You must be signed in to perform this action.'
    case 403:
      return 'You do not have permission to perform this action.'
    case 404:
      return 'The requested service could not be found.'
    case 409:
      return context === 'signup'
        ? 'An account with this email already exists.'
        : 'This information conflicts with an existing record.'
    case 429:
      return 'Too many attempts. Please wait a moment and try again.'
    case 502:
    case 503:
    case 504:
      return 'The authentication service is currently unavailable. Please try again shortly.'
    default:
      if (status >= 500) {
        return 'An unexpected server error occurred. Please try again shortly.'
      }

      return 'The request could not be completed. Please try again.'
  }
}

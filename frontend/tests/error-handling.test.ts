import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { AxiosError, AxiosHeaders } from 'axios'
import { getUserFacingError } from '../src/lib/error-handling.ts'

function makeAxiosError(options: {
  status?: number
  data?: unknown
  code?: string
}): AxiosError {
  const headers = new AxiosHeaders()
  const config = { headers }

  if (options.status === undefined) {
    return new AxiosError(
      'Network Error',
      options.code ?? 'ERR_NETWORK',
      config,
    )
  }

  return new AxiosError('Request failed', options.code, config, undefined, {
    status: options.status,
    statusText: 'Error',
    headers,
    config,
    data: options.data,
  })
}

describe('getUserFacingError', () => {
  it('handles non-Axios errors safely', () => {
    assert.equal(
      getUserFacingError(new Error('internal stack')),
      'Something went wrong. Please try again.',
    )
  })

  it('handles timeouts and network unavailability', () => {
    assert.equal(
      getUserFacingError(makeAxiosError({ code: 'ECONNABORTED' })),
      'The request timed out. Please verify the server is running and try again.',
    )
    assert.equal(
      getUserFacingError(makeAxiosError({ code: 'ERR_NETWORK' })),
      'Unable to reach the server. Check your connection and try again.',
    )
  })

  it('maps 401 responses according to context and token error messages', () => {
    assert.equal(
      getUserFacingError(makeAxiosError({ status: 401 }), 'signin'),
      'Invalid email or password. Please try again.',
    )
    assert.equal(
      getUserFacingError(
        makeAxiosError({ status: 401, data: { status: 401, message: 'Access token expired' } }),
        'session',
      ),
      'Your session has expired. Please sign in again.',
    )
    assert.equal(
      getUserFacingError(
        makeAxiosError({ status: 401, data: { status: 401, message: 'Invalid access token' } }),
        'session',
      ),
      'Your session is invalid. Please sign in again.',
    )
  })

  it('maps 409 signup conflict and 5xx server/availability errors', () => {
    assert.equal(
      getUserFacingError(makeAxiosError({ status: 409 }), 'signup'),
      'An account with this email already exists.',
    )
    assert.equal(
      getUserFacingError(makeAxiosError({ status: 503 })),
      'The authentication service is currently unavailable. Please try again shortly.',
    )
    assert.equal(
      getUserFacingError(makeAxiosError({ status: 500 })),
      'An unexpected server error occurred. Please try again shortly.',
    )
  })

  it('extracts safe 400 validation messages and blocks internal leaks', () => {
    assert.equal(
      getUserFacingError(
        makeAxiosError({ status: 400, data: { message: ['email must be an email'] } }),
      ),
      'email must be an email',
    )
    assert.equal(
      getUserFacingError(
        makeAxiosError({
          status: 400,
          data: { message: 'MongoError stack trace leaked' },
        }),
      ),
      'Please check the information you entered and try again.',
    )
  })
})

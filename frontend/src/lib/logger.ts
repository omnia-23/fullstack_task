import axios from 'axios'

type LogMetadata = Record<string, string | number | boolean | undefined>

function getRequestId(
  data: unknown,
  headers?: Record<string, unknown>,
): string | undefined {
  const headerId = headers?.['x-request-id']
  if (typeof headerId === 'string' && headerId.length > 0) {
    return headerId
  }

  if (
    typeof data === 'object' &&
    data !== null &&
    'requestId' in data &&
    typeof data.requestId === 'string'
  ) {
    return data.requestId
  }

  return undefined
}

function getSanitizedPath(url: string | undefined): string | undefined {
  if (!url) {
    return undefined
  }

  const [path] = url.split('?')
  return path
}

export function logInfo(
  context: string,
  event: string,
  metadata?: LogMetadata,
): void {
  if (!import.meta.env.DEV) {
    return
  }

  console.info('[app:info]', { context, event, ...metadata })
}

export function logWarn(
  context: string,
  event: string,
  metadata?: LogMetadata,
): void {
  console.warn('[app:warn]', { context, event, ...metadata })
}

export function logError(context: string, error: unknown): void {
  const metadata: LogMetadata = { context }

  if (axios.isAxiosError(error)) {
    metadata.errorName = error.name
    metadata.method = error.config?.method?.toUpperCase()
    metadata.path = getSanitizedPath(error.config?.url)
    metadata.status = error.response?.status
    metadata.code = error.code
    metadata.requestId = getRequestId(
      error.response?.data,
      error.response?.headers as Record<string, unknown> | undefined,
    )
  } else if (error instanceof Error) {
    metadata.errorName = error.name
  } else {
    metadata.errorName = 'UnknownError'
  }

  console.error('[app:error]', metadata)
}

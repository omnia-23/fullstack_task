import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';

type ExceptionBody = Record<string, unknown>;

function getExceptionBody(exception: HttpException): ExceptionBody {
  const body: unknown = exception.getResponse();
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return {};
  }

  return body as ExceptionBody;
}

function getRequestId(response: Response): string | undefined {
  const header = response.getHeader('X-Request-Id');
  if (typeof header === 'string') {
    return header;
  }

  return undefined;
}

function getMessage(
  statusCode: number,
  exception: unknown,
  body: ExceptionBody,
): string | string[] {
  if (statusCode >= HttpStatus.INTERNAL_SERVER_ERROR) {
    return 'An unexpected error occurred.';
  }

  const message = body.message;
  if (
    typeof message === 'string' ||
    (Array.isArray(message) && message.every((item) => typeof item === 'string'))
  ) {
    return message;
  }

  if (exception instanceof HttpException) {
    return exception.message;
  }

  return 'The request could not be completed.';
}

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    const statusCode =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;
    const body =
      exception instanceof HttpException ? getExceptionBody(exception) : {};
    const requestId = getRequestId(response);

    if (statusCode >= HttpStatus.INTERNAL_SERVER_ERROR) {
      const logMessage = JSON.stringify({ event: 'http_exception', requestId });
      this.logger.error(
        logMessage,
        exception instanceof Error ? exception.stack : undefined,
      );
    } else {
      this.logger.warn(
        JSON.stringify({
          event: 'http_client_exception',
          requestId,
          statusCode,
          code: typeof body.code === 'string' ? body.code : undefined,
        }),
      );
    }

    const error =
      statusCode >= HttpStatus.INTERNAL_SERVER_ERROR
        ? 'Internal Server Error'
        : typeof body.error === 'string'
          ? body.error
          : (HttpStatus[statusCode] ?? 'Request Error');
    const payload: Record<string, unknown> = {
      statusCode,
      message: getMessage(statusCode, exception, body),
      error,
      timestamp: new Date().toISOString(),
    };

    if (requestId) {
      payload.requestId = requestId;
    }

    if (typeof body.code === 'string' && /^[A-Z0-9_]{1,64}$/.test(body.code)) {
      payload.code = body.code;
    }

    if (typeof body.requiresLogin === 'boolean') {
      payload.requiresLogin = body.requiresLogin;
    }

    if (typeof body.status === 'number') {
      payload.status = body.status;
    }

    response.status(statusCode).json(payload);
  }
}

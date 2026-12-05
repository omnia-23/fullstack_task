import {
  ExecutionContext,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import type { Request, Response } from 'express';
import { JsonWebTokenError, TokenExpiredError } from 'jsonwebtoken';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  private readonly logger = new Logger(JwtAuthGuard.name);

  private logAuthFailure(context: ExecutionContext, code: string): void {
    const http = context.switchToHttp();
    const request = http.getRequest<Request | undefined>();
    const response = http.getResponse<Response | undefined>();
    const requestId = response?.getHeader('X-Request-Id');

    this.logger.warn(
      JSON.stringify({
        event: 'auth_guard_rejected',
        code,
        path: request?.path,
        requestId: typeof requestId === 'string' ? requestId : undefined,
      }),
    );
  }

  handleRequest<TUser = unknown>(
    err: unknown,
    user: TUser,
    info: unknown,
    context: ExecutionContext,
  ): TUser {
    if (info instanceof TokenExpiredError) {
      this.logAuthFailure(context, 'ACCESS_TOKEN_EXPIRED');
      throw new UnauthorizedException({
        status: 401,
        message: 'Access token expired',
        code: 'ACCESS_TOKEN_EXPIRED',
        requiresLogin: false,
      });
    }

    if (info instanceof JsonWebTokenError) {
      this.logAuthFailure(context, 'INVALID_ACCESS_TOKEN');
      throw new UnauthorizedException({
        status: 401,
        message: 'Invalid access token',
        code: 'INVALID_ACCESS_TOKEN',
        requiresLogin: false,
      });
    }

    if (err || !user) {
      this.logAuthFailure(context, 'UNAUTHORIZED');
      throw new UnauthorizedException({
        status: 401,
        message: 'Unauthorized',
        code: 'UNAUTHORIZED',
        requiresLogin: false,
      });
    }

    return user;
  }
}

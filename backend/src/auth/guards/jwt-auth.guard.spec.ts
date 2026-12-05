import { UnauthorizedException, type ExecutionContext } from '@nestjs/common';
import { JsonWebTokenError, TokenExpiredError } from 'jsonwebtoken';
import { JwtAuthGuard } from './jwt-auth.guard';

function createExecutionContext(): ExecutionContext {
  return {
    switchToHttp: () => ({
      getRequest: () => ({ path: '/api/v1/auth/me' }),
      getResponse: () => ({
        getHeader: () => 'req-test-123',
      }),
    }),
  } as unknown as ExecutionContext;
}

describe('JwtAuthGuard', () => {
  let guard: JwtAuthGuard;

  beforeEach(() => {
    guard = new JwtAuthGuard();
  });

  it('returns the authenticated user when validation succeeds', () => {
    const user = { id: 'user-1', email: 'ada@example.com' };
    expect(guard.handleRequest(null, user, undefined, createExecutionContext())).toBe(
      user,
    );
  });

  it('throws UnauthorizedException when JWT is expired', () => {
    const expiredError = new TokenExpiredError('jwt expired', new Date());

    try {
      guard.handleRequest(null, false, expiredError, createExecutionContext());
      throw new Error('Expected UnauthorizedException');
    } catch (error: unknown) {
      expect(error).toBeInstanceOf(UnauthorizedException);
      expect((error as UnauthorizedException).getStatus()).toBe(401);
      expect((error as UnauthorizedException).message).toBe(
        'Access token expired',
      );
    }
  });

  it('throws UnauthorizedException when JWT is malformed or invalid', () => {
    const jwtError = new JsonWebTokenError('invalid signature');

    try {
      guard.handleRequest(null, false, jwtError, createExecutionContext());
      throw new Error('Expected UnauthorizedException');
    } catch (error: unknown) {
      expect(error).toBeInstanceOf(UnauthorizedException);
      expect((error as UnauthorizedException).getStatus()).toBe(401);
      expect((error as UnauthorizedException).message).toBe(
        'Invalid access token',
      );
    }
  });

  it('throws UnauthorizedException when no user or cookie is present', () => {
    try {
      guard.handleRequest(null, false, undefined, createExecutionContext());
      throw new Error('Expected UnauthorizedException');
    } catch (error: unknown) {
      expect(error).toBeInstanceOf(UnauthorizedException);
      expect((error as UnauthorizedException).getStatus()).toBe(401);
      expect((error as UnauthorizedException).message).toBe('Unauthorized');
    }
  });
});

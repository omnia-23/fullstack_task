import { BadRequestException } from '@nestjs/common';
import type { ArgumentsHost } from '@nestjs/common';
import type { Response } from 'express';
import { HttpExceptionFilter } from './http-exception.filter';

describe('HttpExceptionFilter', () => {
  let filter: HttpExceptionFilter;
  let json: jest.Mock;
  let status: jest.Mock;
  let response: Response;
  let host: ArgumentsHost;

  beforeEach(() => {
    filter = new HttpExceptionFilter();
    json = jest.fn();
    status = jest.fn().mockReturnValue({ json });
    response = {
      getHeader: jest.fn().mockReturnValue('request-123'),
      status,
    } as unknown as Response;
    host = {
      switchToHttp: () => ({ getResponse: () => response }),
    } as unknown as ArgumentsHost;
  });

  it('masks internal server details and includes the request ID', () => {
    filter.catch(new Error('database connection string'), host);

    expect(status).toHaveBeenCalledWith(500);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 500,
        message: 'An unexpected error occurred.',
        error: 'Internal Server Error',
        requestId: 'request-123',
      }),
    );
    expect(JSON.stringify(json.mock.calls[0][0])).not.toContain(
      'database connection string',
    );
  });

  it('preserves safe validation messages for client errors', () => {
    filter.catch(
      new BadRequestException({
        message: ['email must be valid'],
        error: 'Bad Request',
      }),
      host,
    );

    expect(status).toHaveBeenCalledWith(400);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 400,
        message: ['email must be valid'],
        error: 'Bad Request',
        requestId: 'request-123',
      }),
    );
  });
});

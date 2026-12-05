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

  it('masks internal server details and returns only status and message', () => {
    filter.catch(new Error('database connection string'), host);

    expect(status).toHaveBeenCalledWith(500);
    expect(json).toHaveBeenCalledWith({
      status: 500,
      message: 'An unexpected error occurred.',
    });
    expect(JSON.stringify(json.mock.calls[0][0])).not.toContain(
      'database connection string',
    );
  });

  it('preserves safe validation messages and returns status and message', () => {
    filter.catch(
      new BadRequestException({
        message: ['email must be valid'],
      }),
      host,
    );

    expect(status).toHaveBeenCalledWith(400);
    expect(json).toHaveBeenCalledWith({
      status: 400,
      message: ['email must be valid'],
    });
  });
});

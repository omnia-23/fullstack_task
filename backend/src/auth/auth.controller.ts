import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Logger,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { CookieOptions, Response } from 'express';
import type { AuthenticatedRequest } from '../common/interfaces/authenticated-request.interface';
import { AuthService } from './auth.service';
import type { AuthUserResponse, LogoutResponse } from './auth.types';
import { LoginDto } from './dto/login.dto';
import { SignupDto } from './dto/signup.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { ACCESS_TOKEN_COOKIE_NAME } from './strategies/jwt.strategy';

function getCookieBaseOptions(): CookieOptions {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
  };
}

function setAccessTokenCookie(
  response: Response,
  accessToken: string,
  expiresInSeconds: number,
): void {
  response.cookie(ACCESS_TOKEN_COOKIE_NAME, accessToken, {
    ...getCookieBaseOptions(),
    maxAge: expiresInSeconds * 1000,
  });
}

@Controller('auth')
export class AuthController {
  private readonly logger = new Logger(AuthController.name);

  constructor(private readonly authService: AuthService) {}

  @Post('signup')
  async signup(
    @Body() dto: SignupDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AuthUserResponse> {
    const authResult = await this.authService.signup(dto);
    setAccessTokenCookie(
      response,
      authResult.data.accessToken,
      authResult.data.expiresIn,
    );

    return {
      success: true,
      message: authResult.message,
      data: {
        user: authResult.data.user,
      },
    };
  }

  @Post('signin')
  @HttpCode(HttpStatus.OK)
  async signin(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AuthUserResponse> {
    const authResult = await this.authService.login(dto);
    setAccessTokenCookie(
      response,
      authResult.data.accessToken,
      authResult.data.expiresIn,
    );

    return {
      success: true,
      message: authResult.message,
      data: {
        user: authResult.data.user,
      },
    };
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  logout(@Res({ passthrough: true }) response: Response): LogoutResponse {
    response.clearCookie(ACCESS_TOKEN_COOKIE_NAME, getCookieBaseOptions());
    this.logger.log(JSON.stringify({ event: 'auth_logout' }));
    return {
      success: true,
      message: 'Logout successful',
    };
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  me(@Req() request: AuthenticatedRequest): AuthUserResponse {
    return {
      success: true,
      message: 'Authenticated user retrieved',
      data: {
        user: request.user,
      },
    };
  }
}

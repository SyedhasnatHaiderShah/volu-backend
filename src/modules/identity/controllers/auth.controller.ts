import { Controller, Post, Body, Req, Get, Delete, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { Request } from 'express';
import { AuthService } from '../services/auth.service';
import {
    StartPhoneAuthDto,
    VerifyPhoneAuthDto,
    RegisterEmailDto,
    LoginEmailDto,
    PasswordResetRequestDto,
    PasswordResetConfirmDto,
    SocialAuthDto,
    RefreshTokenDto
} from '../dto/auth.dto';
import { AuthGuard } from '@nestjs/passport';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('phone/start')
  @ApiOperation({ summary: 'Start phone authentication by sending OTP' })
  startPhoneAuth(@Body() dto: StartPhoneAuthDto, @Req() req: Request) {
    return this.authService.startPhoneAuth(dto, req.ip);
  }

  @Post('phone/verify')
  @ApiOperation({ summary: 'Verify phone OTP and get tokens' })
  verifyPhoneAuth(@Body() dto: VerifyPhoneAuthDto) {
    return this.authService.verifyPhoneAuth(dto);
  }

  @Post('email/register')
  @ApiOperation({ summary: 'Register with email and password' })
  registerByEmail(@Body() dto: RegisterEmailDto) {
      return this.authService.registerByEmail(dto);
  }

  @Post('email/login')
  @ApiOperation({ summary: 'Login with email and password' })
  loginByEmail(@Body() dto: LoginEmailDto) {
      return this.authService.loginByEmail(dto);
  }

  @Post('social')
  @ApiOperation({ summary: 'Social authentication (Google/Apple)' })
  socialAuth(@Body() dto: SocialAuthDto) {
      return this.authService.socialAuth(dto);
  }

  @Post('refresh')
  @ApiOperation({ summary: 'Refresh access token' })
  refreshToken(@Body() dto: RefreshTokenDto) {
      return this.authService.refreshToken(dto);
  }

  @Post('logout')
  @ApiOperation({ summary: 'Logout current session' })
  logout(@Body('refreshToken') refreshToken: string) {
      return this.authService.logout(refreshToken);
  }

  @Post('logout-all')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Logout from all devices' })
  logoutAll(@Req() req: any) {
      return this.authService.logoutAll(req.user.id);
  }

  @Post('password/reset/request')
  @ApiOperation({ summary: 'Request password reset link' })
  resetPasswordRequest(@Body() dto: PasswordResetRequestDto) {
      return this.authService.resetPasswordRequest(dto);
  }

  @Post('password/reset/confirm')
  @ApiOperation({ summary: 'Confirm password reset' })
  resetPasswordConfirm(@Body() dto: PasswordResetConfirmDto) {
      return this.authService.resetPasswordConfirm(dto);
  }

  @Get('me/devices')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all active devices/sessions' })
  getDevices(@Req() req: any) {
      return this.authService.getDevices(req.user.id);
  }

  @Delete('me/devices/:id')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Revoke a specific device session' })
  revokeDevice(@Req() req: any, @Param('id') id: string) {
      return this.authService.revokeDevice(req.user.id, id);
  }
}

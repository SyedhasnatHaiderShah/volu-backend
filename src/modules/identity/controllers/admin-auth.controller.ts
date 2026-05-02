import { Controller, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { AdminAuthService } from '../services/admin-auth.service';
import { AdminLoginDto, Admin2faDto } from '../dto/admin-auth.dto';
import { RefreshTokenDto } from '../dto/auth.dto';
import { AuthService } from '../services/auth.service';

@ApiTags('Admin Auth')
@Controller('admin/auth')
export class AdminAuthController {
  constructor(
    private readonly adminAuthService: AdminAuthService,
    private readonly authService: AuthService,
  ) {}

  @Post('login')
  @ApiOperation({ summary: 'Admin login step 1 (password)' })
  login(@Body() dto: AdminLoginDto) {
    return this.adminAuthService.login(dto);
  }

  @Post('2fa')
  @ApiOperation({ summary: 'Admin login step 2 (TOTP)' })
  verify2fa(@Body() dto: Admin2faDto) {
    return this.adminAuthService.verify2fa(dto);
  }

  @Post('refresh')
  @ApiOperation({ summary: 'Admin token refresh' })
  refresh(@Body() dto: RefreshTokenDto) {
    return this.authService.refreshToken(dto);
  }

  @Post('logout')
  @ApiOperation({ summary: 'Admin logout' })
  logout(@Body('refreshToken') refreshToken: string) {
    return this.authService.logout(refreshToken);
  }
}

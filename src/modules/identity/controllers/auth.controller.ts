import { Controller, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { AuthService } from '../services/auth.service';
import { RegisterPhoneDto, RegisterEmailDto } from '../dto/auth.dto';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register/phone')
  @ApiOperation({ summary: 'Register with phone number (UAE)' })
  registerByPhone(@Body() dto: RegisterPhoneDto) {
    return this.authService.registerByPhone(dto);
  }

  @Post('register/email')
  @ApiOperation({ summary: 'Register with email and password' })
  registerByEmail(@Body() dto: RegisterEmailDto) {
    return this.authService.registerByEmail(dto);
  }
}

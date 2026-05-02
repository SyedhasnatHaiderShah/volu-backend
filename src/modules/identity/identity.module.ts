import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthService } from './services/auth.service';
import { AdminAuthService } from './services/admin-auth.service';
import { OtpService } from './services/otp.service';
import { TokenService } from './services/token.service';
import { PasswordService } from './services/password.service';
import { KeyService } from './services/key.service';
import { KmsService } from './services/kms.service';
import { TotpService } from './services/totp.service';
import { RevocationService } from './services/revocation.service';
import { AuthController } from './controllers/auth.controller';
import { AdminAuthController } from './controllers/admin-auth.controller';
import { SharedModule } from '../../shared/shared.module';
import { JwtStrategy } from './strategies/jwt.strategy';
import { RolesGuard } from './guards/roles.guard';
import { UserRepository } from './repositories/user.repository';

@Module({
  imports: [
    PassportModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (config: ConfigService) => ({
        secret: config.get('JWT_PRIVATE_KEY'),
      }),
      inject: [ConfigService],
    }),
    SharedModule,
  ],
  controllers: [AuthController, AdminAuthController],
  providers: [
    AuthService,
    AdminAuthService,
    OtpService,
    TokenService,
    PasswordService,
    KeyService,
    KmsService,
    TotpService,
    RevocationService,
    JwtStrategy,
    RolesGuard,
    UserRepository,
  ],
  exports: [AuthService, TokenService, RolesGuard, OtpService],
})
export class IdentityModule {}

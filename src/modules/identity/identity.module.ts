import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';
import { AuthService } from './services/auth.service';
import { OtpService } from './services/otp.service';
import { AuthController } from './controllers/auth.controller';
import { UserRepository } from './repositories/user.repository';

@Module({
  imports: [
    PassportModule,
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get('JWT_PRIVATE_KEY') || 'dev-secret',
        signOptions: {
          expiresIn: `${config.get('JWT_ACCESS_TTL_SECONDS') || 900}s`,
        },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, OtpService, UserRepository],
  exports: [AuthService],
})
export class IdentityModule {}

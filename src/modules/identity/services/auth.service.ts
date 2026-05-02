import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../../shared/prisma/prisma.service';
import { OtpService } from './otp.service';
import { TokenService } from './token.service';
import { PasswordService } from './password.service';
import { AuditLogger } from '../../../shared/audit/audit.service';
import {
    StartPhoneAuthDto,
    VerifyPhoneAuthDto,
    RegisterEmailDto,
    LoginEmailDto,
    SocialAuthDto,
    RefreshTokenDto,
    PasswordResetRequestDto,
    PasswordResetConfirmDto
} from '../dto/auth.dto';
import * as crypto from 'crypto';
import { OAuth2Client } from 'google-auth-library';
import appleSignin from 'apple-signin-auth';

@Injectable()
export class AuthService {
  private googleClient: OAuth2Client;

  constructor(
    private readonly prisma: PrismaService,
    private readonly otpService: OtpService,
    private readonly tokenService: TokenService,
    private readonly passwordService: PasswordService,
    private readonly auditLogger: AuditLogger,
  ) {
      this.googleClient = new OAuth2Client();
  }

  async startPhoneAuth(dto: StartPhoneAuthDto, ip: string) {
    await this.otpService.sendOtp(dto.phone, ip);
    return { message: 'OTP sent' };
  }

  async verifyPhoneAuth(dto: VerifyPhoneAuthDto) {
    const isValid = await this.otpService.verifyOtp(dto.phone, dto.otp);
    if (!isValid) {
      await this.auditLogger.record({
        actorRole: 'user',
        action: 'LOGIN_FAILURE_OTP',
        targetType: 'Phone',
        targetId: null,
        metadata: { phone: dto.phone },
      });
      throw new UnauthorizedException('Invalid or expired OTP');
    }

    let user = await this.prisma.client.user.findUnique({
      where: { phone: dto.phone },
    });

    if (!user) {
      user = await this.prisma.client.user.create({
        data: {
          phone: dto.phone,
          name: 'User',
          phoneVerifiedAt: new Date(),
        },
      });
    } else if (!user.phoneVerifiedAt) {
        await this.prisma.client.user.update({
            where: { id: user.id },
            data: { phoneVerifiedAt: new Date() }
        });
    }

    return this.createAuthSession(user, dto.deviceFingerprint, dto.platform, 'LOGIN_SUCCESS_PHONE');
  }

  async registerByEmail(dto: RegisterEmailDto) {
    const existing = await this.prisma.client.user.findFirst({
        where: { OR: [{ email: dto.email }, { phone: dto.phone }] }
    });
    if (existing) {
        throw new ConflictException('Email or phone already registered');
    }

    const passwordHash = await this.passwordService.hash(dto.password);

    const user = await this.prisma.client.user.create({
        data: {
            email: dto.email.toLowerCase(),
            phone: dto.phone,
            passwordHash,
            name: dto.name,
        }
    });

    await this.auditLogger.record({
        actorUserId: user.id,
        actorRole: 'user',
        action: 'REGISTER_SUCCESS_EMAIL',
        targetType: 'User',
        targetId: user.id,
    });

    return this.createAuthSession(user, undefined, undefined, 'LOGIN_SUCCESS_REGISTER');
  }

  async loginByEmail(dto: LoginEmailDto) {
      const user = await this.prisma.client.user.findUnique({
          where: { email: dto.email.toLowerCase() }
      });

      if (!user || !user.passwordHash) {
          throw new UnauthorizedException('Invalid credentials');
      }

      const isValid = await this.passwordService.verify(user.passwordHash, dto.password);
      if (!isValid) {
        await this.auditLogger.record({
            actorRole: 'user',
            action: 'LOGIN_FAILURE_PASSWORD',
            targetType: 'User',
            targetId: user.id,
            metadata: { email: dto.email },
        });
        throw new UnauthorizedException('Invalid credentials');
      }

      return this.createAuthSession(user, undefined, undefined, 'LOGIN_SUCCESS_EMAIL');
  }

  async socialAuth(dto: SocialAuthDto) {
    let sub: string;
    let email: string | undefined;
    let name: string | undefined;

    if (dto.provider === 'google') {
      const ticket = await this.googleClient.verifyIdToken({
        idToken: dto.token,
      });
      const payload = ticket.getPayload();
      if (!payload || !payload.sub) throw new UnauthorizedException('Invalid Google token');
      sub = payload.sub;
      email = payload.email;
      name = payload.name;
    } else if (dto.provider === 'apple') {
      try {
        const payload = await appleSignin.verifyIdToken(dto.token);
        sub = payload.sub;
        email = payload.email;
      } catch (e) {
        throw new UnauthorizedException('Invalid Apple token');
      }
    } else {
      throw new BadRequestException('Unsupported provider');
    }

    let user = await this.prisma.client.user.findFirst({
      where: {
        OR: [
          dto.provider === 'google' ? { socialGoogleSub: sub } : { socialAppleSub: sub },
          email ? { email } : {},
        ].filter(q => Object.keys(q).length > 0)
      }
    });

    if (!user) {
      user = await this.prisma.client.user.create({
        data: {
          email: email?.toLowerCase(),
          name: name || 'User',
          phone: '',
          socialGoogleSub: dto.provider === 'google' ? sub : null,
          socialAppleSub: dto.provider === 'apple' ? sub : null,
        }
      });
    } else {
        const updateData: any = {};
        if (dto.provider === 'google' && !user.socialGoogleSub) updateData.socialGoogleSub = sub;
        if (dto.provider === 'apple' && !user.socialAppleSub) updateData.socialAppleSub = sub;
        if (Object.keys(updateData).length > 0) {
            user = await this.prisma.client.user.update({
                where: { id: user.id },
                data: updateData
            });
        }
    }

    return this.createAuthSession(user, undefined, undefined, `LOGIN_SUCCESS_SOCIAL_${dto.provider.toUpperCase()}`);
  }

  async refreshToken(dto: RefreshTokenDto) {
    const fingerprintHash = crypto.createHash('sha256').update(dto.deviceFingerprint).digest('hex');
    const tokens = await this.tokenService.refreshTokens(dto.refreshToken, fingerprintHash);

    await this.auditLogger.record({
        actorRole: 'user',
        action: 'TOKEN_REFRESH',
        targetType: 'Session',
        targetId: null,
    });

    return tokens;
  }

  async logout(refreshToken: string) {
    await this.tokenService.logout(refreshToken);
    await this.auditLogger.record({
        actorRole: 'user',
        action: 'LOGOUT',
        targetType: 'Session',
        targetId: null,
    });
    return { message: 'Logged out' };
  }

  async logoutAll(userId: string) {
    await this.tokenService.revokeAllSessions(userId, 'Logout all devices');
    await this.auditLogger.record({
        actorUserId: userId,
        actorRole: 'user',
        action: 'LOGOUT_ALL',
        targetType: 'User',
        targetId: userId,
    });
    return { message: 'Logged out from all devices' };
  }

  async getDevices(userId: string) {
      return this.prisma.client.session.findMany({
          where: { userId, revokedAt: null },
          include: { device: true }
      });
  }

  async revokeDevice(userId: string, sessionId: string) {
      const session = await this.prisma.client.session.findFirst({
          where: { id: sessionId, userId }
      });
      if (!session) throw new NotFoundException('Session not found');

      await this.prisma.client.session.update({
          where: { id: sessionId },
          data: { revokedAt: new Date(), revocationReason: 'User requested' }
      });

      return { message: 'Device revoked' };
  }

  async resetPasswordRequest(dto: PasswordResetRequestDto) {
      const user = await this.prisma.client.user.findUnique({
          where: { email: dto.email.toLowerCase() }
      });
      if (!user) return { message: 'If the email exists, a reset link has been sent' };

      const resetToken = crypto.randomBytes(32).toString('hex');
      const resetTokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');

      const redis = (this.otpService as any).redis;
      await redis.set(`pwd_reset:${resetTokenHash}`, user.id, 'EX', 3600);

      console.log(`[PWD_RESET] Token for ${user.email}: ${resetToken}`);
      return { message: 'If the email exists, a reset link has been sent' };
  }

  async resetPasswordConfirm(dto: PasswordResetConfirmDto) {
    const resetTokenHash = crypto.createHash('sha256').update(dto.token).digest('hex');
    const redis = (this.otpService as any).redis;
    const userId = await redis.get(`pwd_reset:${resetTokenHash}`);

    if (!userId) {
        throw new BadRequestException('Invalid or expired reset token');
    }

    const passwordHash = await this.passwordService.hash(dto.newPassword);
    await this.prisma.client.user.update({
        where: { id: userId },
        data: { passwordHash }
    });

    await redis.del(`pwd_reset:${resetTokenHash}`);

    await this.auditLogger.record({
        actorUserId: userId,
        actorRole: 'user',
        action: 'PASSWORD_RESET_SUCCESS',
        targetType: 'User',
        targetId: userId,
    });

    return { message: 'Password reset successful' };
  }

  private async createAuthSession(user: any, fingerprint?: string, platform?: string, action: string = 'LOGIN_SUCCESS') {
    const device = await this.getOrCreateDevice(user.id, fingerprint, platform);
    const accessToken = await this.tokenService.generateAccessToken(user);
    const refreshTokenSecret = await this.tokenService.generateRefreshToken(user.id, device.id);

    await this.auditLogger.record({
      actorUserId: user.id,
      actorRole: 'user',
      action,
      targetType: 'User',
      targetId: user.id,
    });

    return {
      accessToken,
      refreshToken: `${device.id}.${refreshTokenSecret}`,
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        email: user.email,
        role: user.role || 'user',
      },
    };
  }

  private async getOrCreateDevice(userId: string, fingerprint?: string, platform?: string) {
    const deviceFingerprint = fingerprint || crypto.createHash('sha256').update(userId).digest('hex');
    let device = await this.prisma.client.userDevice.findUnique({
      where: { userId_deviceFingerprint: { userId, deviceFingerprint } },
    });

    if (!device) {
      device = await this.prisma.client.userDevice.create({
        data: {
          userId,
          deviceFingerprint,
          platform: platform || 'unknown',
        },
      });
    } else {
        await this.prisma.client.userDevice.update({
            where: { id: device.id },
            data: { lastSeenAt: new Date() }
        });
    }
    return device;
  }
}

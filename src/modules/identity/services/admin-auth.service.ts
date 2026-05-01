import {
  Injectable,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../../../shared/prisma/prisma.service';
import { PasswordService } from './password.service';
import { TotpService } from './totp.service';
import { TokenService } from './token.service';
import { AuditLogger } from '../../../shared/audit/audit.service';
import { AdminLoginDto, Admin2faDto } from '../dto/admin-auth.dto';
import * as crypto from 'crypto';
import { OtpService } from './otp.service';

@Injectable()
export class AdminAuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly passwordService: PasswordService,
    private readonly totpService: TotpService,
    private readonly tokenService: TokenService,
    private readonly auditLogger: AuditLogger,
    private readonly otpService: OtpService,
  ) {}

  async login(dto: AdminLoginDto) {
    const admin = await this.prisma.client.adminUser.findUnique({
      where: { email: dto.email.toLowerCase() },
    });

    if (!admin || admin.status === 'disabled') {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (admin.lockedUntil && admin.lockedUntil > new Date()) {
      throw new ForbiddenException('Account is locked. Please try again later.');
    }

    const isValid = await this.passwordService.verify(admin.passwordHash, dto.password);
    if (!isValid) {
      const failedAttempts = admin.failedAttempts + 1;
      let lockedUntil = null;
      if (failedAttempts >= 5) {
        lockedUntil = new Date(Date.now() + 15 * 60 * 1000);
      }

      await this.prisma.client.adminUser.update({
        where: { id: admin.id },
        data: { failedAttempts, lockedUntil },
      });

      await this.auditLogger.record({
        actorRole: 'admin',
        action: 'ADMIN_LOGIN_FAILURE',
        targetType: 'AdminUser',
        targetId: admin.id,
      });

      throw new UnauthorizedException('Invalid credentials');
    }

    await this.prisma.client.adminUser.update({
      where: { id: admin.id },
      data: { failedAttempts: 0, lockedUntil: null },
    });

    const challengeToken = crypto.randomBytes(32).toString('hex');
    const challengeTokenHash = crypto.createHash('sha256').update(challengeToken).digest('hex');

    const redis = (this.otpService as any).redis;
    await redis.set(`admin_2fa:${challengeTokenHash}`, admin.id, 'EX', 300);

    return { challengeToken };
  }

  async verify2fa(dto: Admin2faDto) {
    const challengeTokenHash = crypto.createHash('sha256').update(dto.challengeToken).digest('hex');
    const redis = (this.otpService as any).redis;
    const adminId = await redis.get(`admin_2fa:${challengeTokenHash}`);

    if (!adminId) {
      throw new UnauthorizedException('Invalid or expired challenge token');
    }

    const admin = await this.prisma.client.adminUser.findUnique({
      where: { id: adminId },
    });

    if (!admin || !admin.totpSecretEncrypted) {
      throw new UnauthorizedException('2FA not enabled for this admin');
    }

    const isValid = await this.totpService.verify(dto.otp, admin.totpSecretEncrypted);
    if (!isValid) {
      await this.auditLogger.record({
        actorUserId: admin.id,
        actorRole: 'admin',
        action: 'ADMIN_2FA_FAILURE',
        targetType: 'AdminUser',
        targetId: admin.id,
      });
      throw new UnauthorizedException('Invalid TOTP code');
    }

    await redis.del(`admin_2fa:${challengeTokenHash}`);

    await this.prisma.client.adminUser.update({
        where: { id: admin.id },
        data: { lastLoginAt: new Date() }
    });

    const accessToken = await this.tokenService.generateAccessToken({
        id: admin.id,
        email: admin.email,
        role: `admin_${admin.role}`,
    });

    let user = await this.prisma.client.user.findUnique({ where: { email: admin.email } });
    if (!user) {
        user = await this.prisma.client.user.create({
            data: {
                email: admin.email,
                phone: `admin-${admin.id}`,
                name: admin.name,
                phoneVerifiedAt: new Date(),
            }
        });
    }

    const deviceFingerprint = crypto.createHash('sha256').update(`admin-${admin.id}`).digest('hex');
    const sessionDevice = await this.getOrCreateDevice(user.id, deviceFingerprint, 'admin-portal');
    const refreshTokenSecret = await this.tokenService.generateRefreshToken(user.id, sessionDevice.id);

    await this.auditLogger.record({
      actorUserId: admin.id,
      actorRole: 'admin',
      action: 'ADMIN_LOGIN_SUCCESS',
      targetType: 'AdminUser',
      targetId: admin.id,
    });

    return {
      accessToken,
      refreshToken: `${sessionDevice.id}.${refreshTokenSecret}`,
      user: {
          id: admin.id,
          name: admin.name,
          email: admin.email,
          role: admin.role,
      }
    };
  }

  private async getOrCreateDevice(userId: string, fingerprint: string, platform: string) {
    let device = await this.prisma.client.userDevice.findUnique({
      where: { userId_deviceFingerprint: { userId, deviceFingerprint: fingerprint } },
    });

    if (!device) {
      device = await this.prisma.client.userDevice.create({
        data: {
          userId,
          deviceFingerprint: fingerprint,
          platform,
        },
      });
    }
    return device;
  }
}

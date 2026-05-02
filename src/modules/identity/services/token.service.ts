import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../../shared/prisma/prisma.service';
import { KeyService } from './key.service';
import * as crypto from 'crypto';
import * as argon2 from 'argon2';
import { AuditLogger } from '../../../shared/audit/audit.service';

@Injectable()
export class TokenService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
    private readonly keyService: KeyService,
    private readonly auditLogger: AuditLogger,
  ) {}

  async generateAccessToken(user: any) {
    const { kid, privateKey } = await this.keyService.getSigningKey();
    const payload = {
      sub: user.id,
      phone: user.phone,
      email: user.email,
      role: user.role || 'user',
      merchantId: user.merchantId,
    };

    return this.jwtService.sign(payload, {
      privateKey,
      algorithm: 'RS256',
      expiresIn: this.config.get('JWT_ACCESS_TTL_SECONDS', 900),
      header: { kid, alg: 'RS256' } as any,
    });
  }

  async generateRefreshToken(userId: string, deviceId: string) {
    const token = crypto.randomBytes(32).toString('hex');
    const hash = await argon2.hash(token);
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

    await this.prisma.client.session.create({
      data: {
        userId,
        deviceId,
        refreshTokenHash: hash,
        issuedAt: new Date(),
        expiresAt,
        lastUsedAt: new Date(),
      },
    });

    return token;
  }

  async refreshTokens(oldToken: string, deviceFingerprintHash: string) {
    const [sessionId, token] = oldToken.split('.');
    if (!sessionId || !token) {
        throw new UnauthorizedException('Invalid refresh token format');
    }

    const session = await this.prisma.client.session.findUnique({
      where: { id: sessionId },
      include: { user: true, device: true },
    });

    if (!session || session.revokedAt) {
      if (session?.revokedAt) {
          await this.revokeAllSessions(session.userId, 'Refresh token reuse detected');
          await this.auditLogger.record({
              actorUserId: session.userId,
              actorRole: 'system',
              action: 'REFRESH_TOKEN_THEFT_DETECTED',
              targetType: 'User',
              targetId: session.userId,
              metadata: { sessionId },
          });
      }
      throw new UnauthorizedException('Invalid refresh token');
    }

    const isValid = await argon2.verify(session.refreshTokenHash, token);
    if (!isValid) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    if (session.device.deviceFingerprint !== deviceFingerprintHash) {
        throw new UnauthorizedException('Device mismatch');
    }

    await this.prisma.client.session.update({
      where: { id: session.id },
      data: { revokedAt: new Date(), revocationReason: 'Rotated' },
    });

    const accessToken = await this.generateAccessToken(session.user);
    const newRefreshTokenSecret = crypto.randomBytes(32).toString('hex');
    const newHash = await argon2.hash(newRefreshTokenSecret);
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

    const newSession = await this.prisma.client.session.create({
      data: {
        userId: session.userId,
        deviceId: session.deviceId,
        refreshTokenHash: newHash,
        issuedAt: new Date(),
        expiresAt,
        lastUsedAt: new Date(),
      },
    });

    return {
      accessToken,
      refreshToken: `${newSession.id}.${newRefreshTokenSecret}`,
    };
  }

  async revokeAllSessions(userId: string, reason: string) {
    await this.prisma.client.session.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date(), revocationReason: reason },
    });
  }

  async logout(refreshToken: string) {
    const [sessionId] = refreshToken.split('.');
    await this.prisma.client.session.update({
        where: { id: sessionId },
        data: { revokedAt: new Date(), revocationReason: 'Logout' }
    });
  }
}

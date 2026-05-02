import { Test, TestingModule } from '@nestjs/testing';
import { TokenService } from './token.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../../shared/prisma/prisma.service';
import { KeyService } from './key.service';
import { AuditLogger } from '../../../shared/audit/audit.service';
import { UnauthorizedException } from '@nestjs/common';
import * as argon2 from 'argon2';

describe('TokenService', () => {
  let service: TokenService;
  let jwtService: JwtService;
  let keyService: KeyService;
  let prisma: PrismaService;

  const mockPrisma = {
    client: {
      session: {
        create: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
        updateMany: jest.fn(),
      },
    },
  };

  const mockKeyService = {
    getSigningKey: jest.fn().mockResolvedValue({ kid: 'v1', privateKey: 'private' }),
  };

  const mockJwtService = {
    sign: jest.fn().mockReturnValue('signed_jwt'),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TokenService,
        { provide: JwtService, useValue: mockJwtService },
        { provide: ConfigService, useValue: { get: jest.fn().mockReturnValue(900) } },
        { provide: PrismaService, useValue: mockPrisma },
        { provide: KeyService, useValue: mockKeyService },
        { provide: AuditLogger, useValue: { record: jest.fn() } },
      ],
    }).compile();

    service = module.get<TokenService>(TokenService);
    jwtService = module.get<JwtService>(JwtService);
    keyService = module.get<KeyService>(KeyService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should generate access token', async () => {
    const token = await service.generateAccessToken({ id: 'u1', phone: 'p1', role: 'user' });
    expect(token).toBe('signed_jwt');
    expect(jwtService.sign).toHaveBeenCalled();
  });

  it('should generate refresh token', async () => {
    (mockPrisma.client.session.create as jest.Mock).mockResolvedValue({ id: 's1' });
    const token = await service.generateRefreshToken('u1', 'd1');
    expect(token).toBeDefined();
    expect(mockPrisma.client.session.create).toHaveBeenCalled();
  });

  it('should refresh tokens', async () => {
      const refreshToken = 's1.secret';
      const hash = await argon2.hash('secret');
      (mockPrisma.client.session.findUnique as jest.Mock).mockResolvedValue({
          id: 's1',
          refreshTokenHash: hash,
          userId: 'u1',
          deviceId: 'd1',
          device: { deviceFingerprint: 'fp_hash' },
          user: { id: 'u1' }
      });
      (mockPrisma.client.session.create as jest.Mock).mockResolvedValue({ id: 's2' });

      const result = await service.refreshTokens(refreshToken, 'fp_hash');
      expect(result.accessToken).toBe('signed_jwt');
      expect(result.refreshToken).toContain('s2.');
      expect(mockPrisma.client.session.update).toHaveBeenCalled();
  });

  it('should detect theft on already revoked token', async () => {
      const refreshToken = 's1.secret';
      (mockPrisma.client.session.findUnique as jest.Mock).mockResolvedValue({
          id: 's1',
          userId: 'u1',
          revokedAt: new Date(),
      });

      await expect(service.refreshTokens(refreshToken, 'fp')).rejects.toThrow(UnauthorizedException);
      expect(mockPrisma.client.session.updateMany).toHaveBeenCalled(); // Should revoke all
  });

  it('should throw on invalid refresh token format', async () => {
      await expect(service.refreshTokens('invalid', 'fp')).rejects.toThrow(UnauthorizedException);
  });

  it('should throw if session not found', async () => {
      (mockPrisma.client.session.findUnique as jest.Mock).mockResolvedValue(null);
      await expect(service.refreshTokens('s1.s', 'fp')).rejects.toThrow(UnauthorizedException);
  });

  it('should throw on device mismatch', async () => {
      const hash = await argon2.hash('secret');
      (mockPrisma.client.session.findUnique as jest.Mock).mockResolvedValue({
          id: 's1',
          refreshTokenHash: hash,
          device: { deviceFingerprint: 'other' }
      });
      await expect(service.refreshTokens('s1.secret', 'fp')).rejects.toThrow(UnauthorizedException);
  });

  it('should logout', async () => {
      await service.logout('s1.secret');
      expect(mockPrisma.client.session.update).toHaveBeenCalled();
  });

  it('should revoke all sessions', async () => {
      await service.revokeAllSessions('u1', 'reason');
      expect(mockPrisma.client.session.updateMany).toHaveBeenCalled();
  });
});

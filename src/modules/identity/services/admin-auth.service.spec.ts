import { Test, TestingModule } from '@nestjs/testing';
import { AdminAuthService } from './admin-auth.service';
import { PrismaService } from '../../../shared/prisma/prisma.service';
import { PasswordService } from './password.service';
import { TotpService } from './totp.service';
import { TokenService } from './token.service';
import { AuditLogger } from '../../../shared/audit/audit.service';
import { OtpService } from './otp.service';
import { UnauthorizedException, ForbiddenException } from '@nestjs/common';

describe('AdminAuthService', () => {
  let service: AdminAuthService;
  let prisma: PrismaService;
  let passwordService: PasswordService;
  let totpService: TotpService;
  let tokenService: TokenService;

  const mockPrisma = {
    client: {
      adminUser: {
        findUnique: jest.fn(),
        update: jest.fn(),
      },
      user: {
          findUnique: jest.fn(),
          create: jest.fn(),
      },
      userDevice: {
          findUnique: jest.fn(),
          create: jest.fn(),
      }
    },
  };

  const mockOtpService = {
      redis: { get: jest.fn(), set: jest.fn(), del: jest.fn() }
  };

  const mockTokenService = {
      generateAccessToken: jest.fn().mockResolvedValue('at'),
      generateRefreshToken: jest.fn().mockResolvedValue('rt'),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AdminAuthService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: PasswordService, useValue: { verify: jest.fn() } },
        { provide: TotpService, useValue: { verify: jest.fn() } },
        { provide: TokenService, useValue: mockTokenService },
        { provide: AuditLogger, useValue: { record: jest.fn() } },
        { provide: OtpService, useValue: mockOtpService },
      ],
    }).compile();

    service = module.get<AdminAuthService>(AdminAuthService);
    prisma = module.get<PrismaService>(PrismaService);
    passwordService = module.get<PasswordService>(PasswordService);
    totpService = module.get<TotpService>(TotpService);
    tokenService = module.get<TokenService>(TokenService);
  });

  describe('login', () => {
    it('should return challenge token on valid password', async () => {
      (mockPrisma.client.adminUser.findUnique as jest.Mock).mockResolvedValue({
        id: 'a1',
        email: 'admin@test.com',
        passwordHash: 'hash',
        status: 'active',
        failedAttempts: 0,
      });
      (passwordService.verify as jest.Mock).mockResolvedValue(true);

      const result = await service.login({ email: 'admin@test.com', password: 'password' });
      expect(result.challengeToken).toBeDefined();
      expect(mockPrisma.client.adminUser.update).toHaveBeenCalledWith(expect.objectContaining({
          data: { failedAttempts: 0, lockedUntil: null }
      }));
    });

    it('should throw if admin not found', async () => {
        (mockPrisma.client.adminUser.findUnique as jest.Mock).mockResolvedValue(null);
        await expect(service.login({ email: 'none@test.com', password: 'p' })).rejects.toThrow(UnauthorizedException);
    });

    it('should throw if account is locked', async () => {
        (mockPrisma.client.adminUser.findUnique as jest.Mock).mockResolvedValue({
            id: 'a1',
            lockedUntil: new Date(Date.now() + 10000),
        });
        await expect(service.login({ email: 'admin@test.com', password: 'pw' }))
          .rejects.toThrow(ForbiddenException);
    });

    it('should handle failed login and lockout', async () => {
        (mockPrisma.client.adminUser.findUnique as jest.Mock).mockResolvedValue({
            id: 'a1',
            email: 'admin@test.com',
            passwordHash: 'hash',
            status: 'active',
            failedAttempts: 4,
        });
        (passwordService.verify as jest.Mock).mockResolvedValue(false);

        await expect(service.login({ email: 'admin@test.com', password: 'wrong' })).rejects.toThrow(UnauthorizedException);
        expect(mockPrisma.client.adminUser.update).toHaveBeenCalledWith(expect.objectContaining({
            data: expect.objectContaining({ failedAttempts: 5, lockedUntil: expect.any(Date) })
        }));
    });
  });

  describe('verify2fa', () => {
    it('should verify 2fa and return tokens', async () => {
        (mockOtpService.redis.get as jest.Mock).mockResolvedValue('a1');
        (mockPrisma.client.adminUser.findUnique as jest.Mock).mockResolvedValue({
            id: 'a1',
            email: 'admin@test.com',
            totpSecretEncrypted: 'encrypted',
            role: 'super',
            name: 'Admin',
        });
        (totpService.verify as jest.Mock).mockResolvedValue(true);
        (mockPrisma.client.user.findUnique as jest.Mock).mockResolvedValue({ id: 'u1' });
        (mockPrisma.client.userDevice.findUnique as jest.Mock).mockResolvedValue({ id: 'd1' });

        const result = await service.verify2fa({ challengeToken: 'ct', otp: '123456' });
        expect(result.accessToken).toBeDefined();
        expect(result.refreshToken).toBeDefined();
    });

    it('should throw if challenge token expired', async () => {
        (mockOtpService.redis.get as jest.Mock).mockResolvedValue(null);
        await expect(service.verify2fa({ challengeToken: 'expired', otp: '123456' })).rejects.toThrow(UnauthorizedException);
    });

    it('should throw if TOTP is invalid', async () => {
        (mockOtpService.redis.get as jest.Mock).mockResolvedValue('a1');
        (mockPrisma.client.adminUser.findUnique as jest.Mock).mockResolvedValue({
            id: 'a1',
            totpSecretEncrypted: 'encrypted',
        });
        (totpService.verify as jest.Mock).mockResolvedValue(false);

        await expect(service.verify2fa({ challengeToken: 'ct', otp: 'wrong' })).rejects.toThrow(UnauthorizedException);
    });

    it('should throw if 2FA not enabled', async () => {
        (mockOtpService.redis.get as jest.Mock).mockResolvedValue('a1');
        (mockPrisma.client.adminUser.findUnique as jest.Mock).mockResolvedValue({
            id: 'a1',
            totpSecretEncrypted: null,
        });
        await expect(service.verify2fa({ challengeToken: 'ct', otp: '123456' })).rejects.toThrow(UnauthorizedException);
    });
  });
});

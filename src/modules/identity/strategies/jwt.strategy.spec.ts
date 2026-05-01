import { Test, TestingModule } from '@nestjs/testing';
import { JwtStrategy } from './jwt.strategy';
import { ConfigService } from '@nestjs/config';
import { KeyService } from '../services/key.service';
import { RevocationService } from '../services/revocation.service';
import { UnauthorizedException } from '@nestjs/common';

describe('JwtStrategy', () => {
  let strategy: JwtStrategy;
  let keyService: KeyService;
  let revocationService: RevocationService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JwtStrategy,
        { provide: ConfigService, useValue: { get: jest.fn() } },
        { provide: KeyService, useValue: { getPublicKey: jest.fn() } },
        { provide: RevocationService, useValue: { isRevoked: jest.fn() } },
      ],
    }).compile();

    strategy = module.get<JwtStrategy>(JwtStrategy);
    keyService = module.get<KeyService>(KeyService);
    revocationService = module.get<RevocationService>(RevocationService);
  });

  it('should validate and return payload', async () => {
    const payload = { sub: 'u1', email: 'e', phone: 'p', role: 'user', merchantId: 'm' };
    (revocationService.isRevoked as jest.Mock).mockResolvedValue(false);

    const result = await strategy.validate(payload);
    expect(result.id).toBe('u1');
  });

  it('should throw if token is revoked', async () => {
      const payload = { sub: 'u1', jti: 'j1' };
      (revocationService.isRevoked as jest.Mock).mockResolvedValue(true);

      await expect(strategy.validate(payload)).rejects.toThrow(UnauthorizedException);
  });
});

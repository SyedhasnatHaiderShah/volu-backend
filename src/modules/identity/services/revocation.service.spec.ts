import { Test, TestingModule } from '@nestjs/testing';
import { RevocationService } from './revocation.service';
import { ConfigService } from '@nestjs/config';

describe('RevocationService', () => {
  let service: RevocationService;
  const mockRedis = {
    set: jest.fn(),
    get: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RevocationService,
        { provide: ConfigService, useValue: { get: jest.fn().mockReturnValue('redis://localhost:6379') } },
      ],
    }).compile();

    service = module.get<RevocationService>(RevocationService);
    (service as any).redis = mockRedis;
  });

  it('should revoke a token', async () => {
    await service.revoke('jti-1');
    expect(mockRedis.set).toHaveBeenCalledWith('revoked_jwt:jti-1', '1', 'EX', 900);
  });

  it('should check if a token is revoked', async () => {
    mockRedis.get.mockResolvedValue('1');
    expect(await service.isRevoked('jti-1')).toBe(true);

    mockRedis.get.mockResolvedValue(null);
    expect(await service.isRevoked('jti-2')).toBe(false);
  });
});

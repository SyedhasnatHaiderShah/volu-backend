import { Test, TestingModule } from '@nestjs/testing';
import { TotpService } from './totp.service';
import { KmsService } from './kms.service';

describe('TotpService', () => {
  let service: TotpService;
  let kmsService: KmsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TotpService,
        { provide: KmsService, useValue: { encrypt: jest.fn().mockResolvedValue('encrypted'), decrypt: jest.fn().mockResolvedValue('secret') } },
      ],
    }).compile();

    service = module.get<TotpService>(TotpService);
    kmsService = module.get<KmsService>(KmsService);
  });

  it('should generate secret', async () => {
    const result = await service.generateSecret();
    expect(result.secret).toBeDefined();
    expect(result.otpauthUrl).toContain('Volu');
  });

  it('should encrypt secret', async () => {
      const result = await service.encryptSecret('my-secret');
      expect(result).toBe('encrypted');
  });

  it('should verify token', async () => {
      const isValid = await service.verify('123456', 'some-encrypted-stuff');
      expect(isValid).toBe(true);
  });
});

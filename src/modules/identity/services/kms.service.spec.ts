import { Test, TestingModule } from '@nestjs/testing';
import { KmsService } from './kms.service';
import { ConfigService } from '@nestjs/config';

describe('KmsService', () => {
  let service: KmsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        KmsService,
        { provide: ConfigService, useValue: { get: jest.fn() } },
      ],
    }).compile();

    service = module.get<KmsService>(KmsService);
  });

  it('should encrypt and decrypt correctly', async () => {
    const text = 'hello-world';
    const encrypted = await service.encrypt(text);
    expect(encrypted).not.toBe(text);
    const decrypted = await service.decrypt(encrypted);
    expect(decrypted).toBe(text);
  });
});

import { Test, TestingModule } from '@nestjs/testing';
import { KeyService } from './key.service';
import { ConfigService } from '@nestjs/config';

describe('KeyService', () => {
  let service: KeyService;
  let configService: ConfigService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        KeyService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key) => {
              if (key === 'JWT_PRIVATE_KEY') return 'private';
              if (key === 'JWT_PUBLIC_KEY') return 'public';
              return null;
            }),
          },
        },
      ],
    }).compile();

    service = module.get<KeyService>(KeyService);
    configService = module.get<ConfigService>(ConfigService);
    service.onModuleInit();
  });

  it('should load keys on init', async () => {
    const signingKey = await service.getSigningKey();
    expect(signingKey.privateKey).toBe('private');
    expect(signingKey.kid).toBe('v1');
  });

  it('should return public key by kid', async () => {
    const publicKey = await service.getPublicKey('v1');
    expect(publicKey).toBe('public');
  });

  it('should return all public keys', async () => {
      const keys = await service.getAllPublicKeys();
      expect(keys['v1']).toBe('public');
  });

  it('should rotate keys', async () => {
      await service.rotateKeys('v2', 'priv2', 'pub2');
      const signingKey = await service.getSigningKey();
      expect(signingKey.kid).toBe('v2');
      expect(signingKey.privateKey).toBe('priv2');
  });
});

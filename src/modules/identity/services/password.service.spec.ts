import { Test, TestingModule } from '@nestjs/testing';
import { PasswordService } from './password.service';

describe('PasswordService', () => {
  let service: PasswordService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PasswordService],
    }).compile();

    service = module.get<PasswordService>(PasswordService);
  });

  it('should hash and verify password correctly', async () => {
    const password = 'StrongPassword123!';
    const hash = await service.hash(password);
    expect(hash).toBeDefined();
    const isValid = await service.verify(hash, password);
    expect(isValid).toBe(true);
  });

  it('should use argon2id', async () => {
      const hash = await service.hash('test');
      expect(hash).toContain('$argon2id$');
  });
});

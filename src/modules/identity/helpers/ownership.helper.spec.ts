import { ForbiddenException } from '@nestjs/common';
import { assertOwnership } from './ownership.helper';

describe('assertOwnership', () => {
  const user = { id: 'u1', role: 'user', merchantId: 'm1' };
  const admin = { id: 'a1', role: 'admin_super' };

  it('should allow owner of userId', () => {
    expect(() => assertOwnership(user, { userId: 'u1' })).not.toThrow();
  });

  it('should allow owner of merchantId', () => {
    expect(() => assertOwnership(user, { merchantId: 'm1' })).not.toThrow();
  });

  it('should allow admin', () => {
    expect(() => assertOwnership(admin, { userId: 'other' })).not.toThrow();
  });

  it('should throw if not owner', () => {
    expect(() => assertOwnership(user, { userId: 'u2' })).toThrow(ForbiddenException);
  });

  it('should throw if not merchant owner', () => {
    expect(() => assertOwnership(user, { merchantId: 'm2' })).toThrow(ForbiddenException);
  });
});

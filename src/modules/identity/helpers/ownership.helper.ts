import { ForbiddenException } from '@nestjs/common';

export interface ResourceWithUserId {
  userId: string;
}

export interface ResourceWithMerchantId {
    merchantId: string;
}

export function assertOwnership(user: any, resource: ResourceWithUserId | ResourceWithMerchantId) {
  if (user.role && user.role.startsWith('admin_')) {
    return;
  }

  if ('userId' in resource && resource.userId === user.id) {
    return;
  }

  if ('merchantId' in resource && user.merchantId === (resource as ResourceWithMerchantId).merchantId) {
      return;
  }

  throw new ForbiddenException('You do not own this resource');
}

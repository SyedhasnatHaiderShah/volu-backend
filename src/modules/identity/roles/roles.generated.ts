// This file is auto-generated from roles.yaml. Do not edit manually.

export type Role =
  | 'user'
  | 'merchant_owner'
  | 'merchant_branch_manager'
  | 'merchant_cashier'
  | 'merchant_accountant'
  | 'admin_super'
  | 'admin_operations'
  | 'admin_finance'
  | 'admin_marketing'
  | 'admin_support';

export type Permission =
  | 'ads:manage'
  | 'branches:manage'
  | 'branches:read'
  | 'coupons:read'
  | 'coupons:redeem'
  | 'coupons:verify'
  | 'deals:manage'
  | 'deals:read'
  | 'deals:review'
  | 'ledger:read'
  | 'merchant:read'
  | 'merchant:write'
  | 'merchants:manage'
  | 'notifications:send'
  | 'orders:read'
  | 'payouts:manage'
  | 'payouts:read'
  | 'payouts:request'
  | 'profile:read'
  | 'profile:write'
  | 'raffles:manage'
  | 'redemptions:read'
  | 'refunds:process'
  | 'reporting:read'
  | 'staff:manage'
  | 'staff:read'
  | 'users:read';

export const ROLE_PERMISSIONS: Record<Role, string[]> = {
  "user": [
    "profile:read",
    "profile:write",
    "orders:read",
    "coupons:read",
    "coupons:redeem"
  ],
  "merchant_owner": [
    "merchant:read",
    "merchant:write",
    "branches:manage",
    "staff:manage",
    "deals:manage",
    "payouts:request"
  ],
  "merchant_branch_manager": [
    "merchant:read",
    "branches:read",
    "deals:read",
    "redemptions:read",
    "staff:read"
  ],
  "merchant_cashier": [
    "coupons:verify",
    "coupons:redeem"
  ],
  "merchant_accountant": [
    "merchant:read",
    "ledger:read",
    "payouts:read"
  ],
  "admin_super": [
    "*"
  ],
  "admin_operations": [
    "merchants:manage",
    "deals:review",
    "users:read"
  ],
  "admin_finance": [
    "payouts:manage",
    "ledger:read",
    "reporting:read"
  ],
  "admin_marketing": [
    "ads:manage",
    "notifications:send",
    "raffles:manage"
  ],
  "admin_support": [
    "users:read",
    "orders:read",
    "refunds:process"
  ]
};

export const ALL_ROLES: Role[] = ["user","merchant_owner","merchant_branch_manager","merchant_cashier","merchant_accountant","admin_super","admin_operations","admin_finance","admin_marketing","admin_support"];

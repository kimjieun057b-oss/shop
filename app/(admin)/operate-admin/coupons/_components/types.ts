import type { CouponDiscountType } from '@/lib/coupon';

export type { CouponDiscountType };

export type CouponStatus = '사용' | '중지';

export type CouponListItem = {
  id: number;
  name: string;
  discountType: CouponDiscountType;
  discountValue: number;
  minOrderAmount: number;
  maxDiscountAmount: number;
  validDays: number;
  status: CouponStatus;
  createdAt: string;
  // user_coupons에서 집계한 파생값(누적 발급 수).
  issuedCount: number;
};

export type CouponFormValues = {
  name: string;
  discountType: CouponDiscountType;
  discountValue: string;
  minOrderAmount: string;
  maxDiscountAmount: string;
  validDays: string;
  status: CouponStatus;
};

export type CouponIssuanceItem = {
  id: number;
  memberName: string;
  memberEmail: string;
  issuedAt: string;
  expiresAt: string;
  usedAt: string | null;
  status: '사용가능' | '사용완료' | '기간만료';
};

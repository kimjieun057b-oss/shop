import type { Metadata } from 'next';

import { getCouponPolicies } from '@/lib/db/coupons';

import { CouponsPageClient } from './_components/CouponsPageClient';

export const metadata: Metadata = {
  title: '스토어 관리자 · 쿠폰관리',
};

export const dynamic = 'force-dynamic';

export default async function CouponsPage() {
  const coupons = await getCouponPolicies();

  return <CouponsPageClient coupons={coupons} />;
}

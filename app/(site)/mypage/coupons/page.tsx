import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { getSessionUser } from '@/lib/auth/session';

import { MOCK_COUPONS } from '../_lib/mockData';
import { CouponTabs } from './_components/CouponTabs';

export const metadata: Metadata = {
  title: '쿠폰내역',
};

export const dynamic = 'force-dynamic';

export default async function CouponsPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect('/login');
  }

  return (
    <div>
      <h1 className="mb-6 text-xl font-semibold tracking-tight text-neutral-900 sm:text-2xl">
        쿠폰내역
      </h1>
      <CouponTabs coupons={MOCK_COUPONS} />
    </div>
  );
}

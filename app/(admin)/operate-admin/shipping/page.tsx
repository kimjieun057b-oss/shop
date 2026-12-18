import type { Metadata } from 'next';

import { getShippingOrders } from '@/lib/db/orders';

import { ShippingPageClient } from './_components/ShippingPageClient';

export const metadata: Metadata = {
  title: '스토어 관리자 · 배송관리',
};

export const dynamic = 'force-dynamic';

export default async function ShippingPage() {
  const rows = await getShippingOrders();

  return <ShippingPageClient rows={rows} />;
}

import type { Metadata } from 'next';

import { getOrdersForAdmin } from '@/lib/db/orders';

import { OrdersPageClient } from './_components/OrdersPageClient';

export const metadata: Metadata = {
  title: '스토어 관리자 · 주문관리',
};

export const dynamic = 'force-dynamic';

export default async function OrdersPage() {
  const orders = await getOrdersForAdmin();

  return <OrdersPageClient orders={orders} />;
}

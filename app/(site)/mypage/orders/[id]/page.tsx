import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';

import { getSessionUser } from '@/lib/auth/session';
import { getOrderById } from '@/lib/db/orders';

import { OrderDetailView } from '../../../_components/OrderDetailView';

export const metadata: Metadata = {
  title: '주문 상세',
};

export const dynamic = 'force-dynamic';

type MyOrderDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function MyOrderDetailPage({ params }: MyOrderDetailPageProps) {
  const user = await getSessionUser();
  if (!user) {
    redirect('/login');
  }

  const { id } = await params;
  const order = await getOrderById(user.id, Number(id));

  if (!order) {
    notFound();
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">주문 상세</h1>
          <p className="mt-1 text-sm text-gray-500">주문번호 {order.orderNo}</p>
        </div>
        <Link href="/mypage/orders" className="text-sm text-gray-500 underline">
          목록으로
        </Link>
      </div>

      <OrderDetailView order={order} />
    </main>
  );
}

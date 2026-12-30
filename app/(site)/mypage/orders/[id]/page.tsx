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
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-neutral-900 sm:text-2xl">
            주문 상세
          </h1>
          <p className="mt-1 text-sm text-neutral-500">주문번호 {order.orderNo}</p>
        </div>
        <Link href="/mypage/orders" className="text-sm text-neutral-500 underline hover:text-black">
          목록으로
        </Link>
      </div>

      <OrderDetailView
        order={order}
        canRequestCancel={order.status === '결제완료' || order.status === '배송준비'}
      />
    </div>
  );
}

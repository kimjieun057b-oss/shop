import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';

import { Button } from '@/components/common/Button';
import { getSessionUser } from '@/lib/auth/session';
import { getOrderById } from '@/lib/db/orders';

import { OrderDetailView } from '../../../_components/OrderDetailView';

export const metadata: Metadata = {
  title: '주문 완료',
};

export const dynamic = 'force-dynamic';

type OrderCompletePageProps = {
  params: Promise<{ id: string }>;
};

export default async function OrderCompletePage({ params }: OrderCompletePageProps) {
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
    <main className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-8 flex flex-col items-center gap-2 text-center">
        <h1 className="text-xl font-semibold tracking-tight text-neutral-900 sm:text-2xl">
          주문이 완료되었습니다
        </h1>
        <p className="text-sm text-neutral-500">주문번호 {order.orderNo}</p>
      </div>

      <OrderDetailView order={order} />

      <div className="mt-8 flex justify-center">
        <Button variant="shopPrimary" nativeButton={false} render={<Link href="/" />} size="large">
          쇼핑 계속하기
        </Button>
      </div>
    </main>
  );
}

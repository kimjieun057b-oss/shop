import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';

import { Button } from '@/components/common/Button';
import { getSessionUser } from '@/lib/auth/session';
import { getOrderById } from '@/lib/db/orders';

export const metadata: Metadata = {
  title: '주문 완료',
};

export const dynamic = 'force-dynamic';

function formatPrice(value: number) {
  return `${value.toLocaleString('ko-KR')}원`;
}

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
        <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">주문이 완료되었습니다</h1>
        <p className="text-sm text-gray-500">주문번호 {order.orderNo}</p>
      </div>

      <section className="flex flex-col divide-y divide-gray-100 rounded-lg border border-gray-200">
        {order.items.map((item, index) => (
          <div key={index} className="flex items-center justify-between gap-3 p-4 text-sm">
            <span className="min-w-0 flex-1">
              <span className="text-gray-800">{item.name}</span>
              <span className="ml-1.5 text-gray-400">
                {item.option} · {item.quantity}개
              </span>
            </span>
            <span className="shrink-0 font-medium text-gray-800">
              {formatPrice(item.price * item.quantity)}
            </span>
          </div>
        ))}
      </section>

      <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 rounded-lg border border-gray-200 p-4.5 text-sm">
        <div>
          <dt className="mb-1 text-gray-400">결제수단</dt>
          <dd className="text-gray-800">{order.paymentMethod}</dd>
        </div>
        <div>
          <dt className="mb-1 text-gray-400">총 결제금액</dt>
          <dd className="font-semibold text-gray-900">{formatPrice(order.totalAmount)}</dd>
        </div>
        <div className="col-span-2">
          <dt className="mb-1 text-gray-400">배송지</dt>
          <dd className="text-gray-800">
            {order.recipientName} · {order.recipientPhone}
            <br />
            {order.recipientAddress}
          </dd>
        </div>
      </dl>

      <div className="mt-8 flex justify-center">
        <Button nativeButton={false} render={<Link href="/" />} size="large">
          쇼핑 계속하기
        </Button>
      </div>
    </main>
  );
}

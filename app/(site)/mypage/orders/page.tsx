import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { redirect } from 'next/navigation';

import { getSessionUser } from '@/lib/auth/session';
import { getOrdersForUser } from '@/lib/db/orders';

export const metadata: Metadata = {
  title: '주문내역',
};

export const dynamic = 'force-dynamic';

function formatPrice(value: number) {
  return `${value.toLocaleString('ko-KR')}원`;
}

export default async function MyOrdersPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect('/login');
  }

  const orders = await getOrdersForUser(user.id);

  return (
    <div>
      <h1 className="mb-6 text-xl font-semibold tracking-tight text-neutral-900 sm:text-2xl">
        주문내역
      </h1>

      {orders.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-24 text-center">
          <p className="text-sm text-neutral-500">주문 내역이 없습니다.</p>
          <Link
            href="/"
            className="text-sm font-medium text-neutral-900 underline underline-offset-2 hover:text-black"
          >
            쇼핑 계속하기
          </Link>
        </div>
      ) : (
        <ul className="flex flex-col gap-4">
          {orders.map((order) => (
            <li key={order.id} className="border border-neutral-200">
              <Link
                href={`/mypage/orders/${order.id}`}
                className="flex flex-col gap-4 p-4 hover:border-neutral-400 sm:p-5"
              >
                <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                  <span className="text-xs text-neutral-400">
                    {order.date} · {order.orderNo}
                  </span>
                  <span className="text-xs font-semibold tracking-wide text-neutral-900 uppercase">
                    {order.status}
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  {order.thumbnailUrl ? (
                    <Image
                      src={order.thumbnailUrl}
                      alt=""
                      width={80}
                      height={80}
                      className="size-20 shrink-0 bg-neutral-100 object-cover"
                    />
                  ) : (
                    <div className="size-20 shrink-0 bg-neutral-100" aria-hidden />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm text-neutral-900">{order.itemsSummary}</p>
                    <p className="mt-1.5 text-sm font-semibold text-neutral-900">
                      {formatPrice(order.totalAmount)}
                    </p>
                  </div>
                  <span aria-hidden className="shrink-0 text-neutral-300">
                    →
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

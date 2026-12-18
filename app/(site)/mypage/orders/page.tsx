import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';

import { Badge } from '@/components/common/Badge';
import { getSessionUser } from '@/lib/auth/session';
import { getOrdersForUser, type UserOrderSummary } from '@/lib/db/orders';

export const metadata: Metadata = {
  title: '주문내역',
};

export const dynamic = 'force-dynamic';

function formatPrice(value: number) {
  return `${value.toLocaleString('ko-KR')}원`;
}

const STATUS_BADGE_VARIANT: Record<UserOrderSummary['status'], 'default' | 'primary' | 'success' | 'warning'> = {
  결제완료: 'success',
  배송준비: 'primary',
  배송중: 'primary',
  배송완료: 'success',
  취소요청: 'warning',
  환불완료: 'default',
};

export default async function MyOrdersPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect('/login');
  }

  const orders = await getOrdersForUser(user.id);

  return (
    <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-10">
      <h1 className="mb-6 text-xl font-bold text-gray-900 sm:text-2xl">주문내역</h1>

      {orders.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-20 text-center">
          <p className="text-gray-500">주문 내역이 없습니다.</p>
          <Link href="/" className="text-sm text-primary underline">
            쇼핑 계속하기
          </Link>
        </div>
      ) : (
        <div className="flex flex-col divide-y divide-gray-100 rounded-lg border border-gray-200">
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/mypage/orders/${order.id}`}
              className="flex flex-col gap-2 p-4.5 hover:bg-gray-50"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">
                  {order.date} · {order.orderNo}
                </span>
                <Badge variant={STATUS_BADGE_VARIANT[order.status]}>{order.status}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-900">{order.itemsSummary}</span>
                <span className="text-sm font-semibold text-gray-900">
                  {formatPrice(order.totalAmount)}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}

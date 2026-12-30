import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';

import { getSessionUser } from '@/lib/auth/session';
import { getUserCouponsForDisplay } from '@/lib/db/coupons';
import { getMileageBalance } from '@/lib/db/mileage';
import { getOrdersForUser } from '@/lib/db/orders';
import { findUserById } from '@/lib/db/users';

export const metadata: Metadata = {
  title: '마이페이지',
};

export const dynamic = 'force-dynamic';

function formatPrice(value: number) {
  return `${value.toLocaleString('ko-KR')}원`;
}

const ORDER_STEPS = ['결제완료', '배송준비', '배송중', '배송완료'] as const;

export default async function MyPage() {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    redirect('/login');
  }

  const [user, orders, coupons, mileageBalance] = await Promise.all([
    findUserById(sessionUser.id),
    getOrdersForUser(sessionUser.id),
    getUserCouponsForDisplay(sessionUser.id),
    getMileageBalance(sessionUser.id),
  ]);

  const stepCounts = ORDER_STEPS.map((status) => ({
    status,
    count: orders.filter((order) => order.status === status).length,
  }));
  const cancelRefundCount = orders.filter(
    (order) => order.status === '취소요청' || order.status === '환불완료'
  ).length;
  const availableCouponCount = coupons.filter((coupon) => coupon.status === 'available').length;

  const recentOrders = orders.slice(0, 3);

  return (
    <div>
      <h1 className="mb-6 text-xl font-semibold tracking-tight text-neutral-900 sm:text-2xl">
        마이페이지
      </h1>

      <section className="mb-10 bg-neutral-900 px-6 py-7 text-white sm:px-8 sm:py-8">
        <p className="mb-2 text-xs font-semibold tracking-widest text-white/50 uppercase">
          Welcome back
        </p>
        <h2 className="mb-6 text-lg font-semibold sm:text-xl">
          {user?.name ?? sessionUser.name}님, 환영합니다.
        </h2>
        <div className="grid grid-cols-2 gap-y-5 border-t border-white/15 pt-5 sm:grid-cols-4">
          <Link href="/mypage/mileage" className="px-1 transition-opacity hover:opacity-70 sm:px-5">
            <p className="mb-2 text-xs text-white/70">적립금</p>
            <p className="text-lg font-bold sm:text-xl">
              {mileageBalance.toLocaleString('ko-KR')}
              <span className="ml-0.5 text-sm font-medium text-white/80">원</span>
            </p>
          </Link>
          <Link
            href="/mypage/coupons"
            className="border-l border-white/15 px-1 transition-opacity hover:opacity-70 sm:px-5"
          >
            <p className="mb-2 text-xs text-white/70">쿠폰</p>
            <p className="text-lg font-bold sm:text-xl">
              {availableCouponCount}
              <span className="ml-0.5 text-sm font-medium text-white/80">장</span>
            </p>
          </Link>
          <Link
            href="/mypage/orders"
            className="border-l border-white/15 px-1 transition-opacity hover:opacity-70 sm:px-5"
          >
            <p className="mb-2 text-xs text-white/70">주문내역</p>
            <p className="text-lg font-bold sm:text-xl">
              {orders.length}
              <span className="ml-0.5 text-sm font-medium text-white/80">건</span>
            </p>
          </Link>
          <Link
            href="/mypage/orders"
            className="border-l border-white/15 px-1 transition-opacity hover:opacity-70 sm:px-5"
          >
            <p className="mb-2 text-xs text-white/70">취소/환불</p>
            <p className="text-lg font-bold sm:text-xl">
              {cancelRefundCount}
              <span className="ml-0.5 text-sm font-medium text-white/80">건</span>
            </p>
          </Link>
        </div>
      </section>

      <section className="mb-10">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold tracking-wide text-neutral-900">주문 처리 현황</h2>
          <Link
            href="/mypage/orders"
            className="text-xs text-neutral-400 underline underline-offset-2 hover:text-black"
          >
            주문내역 전체보기
          </Link>
        </div>
        <Link
          href="/mypage/orders"
          className="grid grid-cols-4 divide-x divide-neutral-200 border border-neutral-200 text-center hover:border-neutral-400"
        >
          {stepCounts.map(({ status, count }) => (
            <div key={status} className="flex flex-col gap-1 px-1 py-5 sm:py-6">
              <span className="text-lg font-semibold text-neutral-900 sm:text-xl">{count}</span>
              <span className="text-[11px] text-neutral-500 sm:text-xs">{status}</span>
            </div>
          ))}
        </Link>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold tracking-wide text-neutral-900">최근 주문</h2>
        </div>
        {recentOrders.length === 0 ? (
          <div className="flex flex-col items-center gap-3 border border-neutral-200 py-12 text-center">
            <p className="text-sm text-neutral-500">주문 내역이 없습니다.</p>
            <Link
              href="/"
              className="text-sm font-medium text-neutral-900 underline underline-offset-2 hover:text-black"
            >
              쇼핑 계속하기
            </Link>
          </div>
        ) : (
          <ul className="border-t border-neutral-200">
            {recentOrders.map((order) => (
              <li key={order.id} className="border-b border-neutral-200">
                <Link
                  href={`/mypage/orders/${order.id}`}
                  className="flex flex-col gap-2 py-4 hover:text-neutral-500"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-neutral-400">
                      {order.date} · {order.orderNo}
                    </span>
                    <span className="text-xs font-semibold tracking-wide text-neutral-900 uppercase">
                      {order.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-neutral-900">{order.itemsSummary}</span>
                    <span className="text-sm font-semibold text-neutral-900">
                      {formatPrice(order.totalAmount)}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';

import { getSessionUser } from '@/lib/auth/session';
import { getOrdersForUser } from '@/lib/db/orders';

import { NewInquiryForm } from './_components/NewInquiryForm';

export const metadata: Metadata = {
  title: '1:1 문의하기',
};

export const dynamic = 'force-dynamic';

export default async function NewInquiryPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect('/login');
  }

  const orders = await getOrdersForUser(user.id);

  return (
    <main className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-12">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-xl font-semibold tracking-tight text-neutral-900 sm:text-2xl">
          1:1 문의하기
        </h1>
        <Link href="/mypage/inquiries" className="text-sm text-neutral-500 underline hover:text-black">
          목록으로
        </Link>
      </div>

      <NewInquiryForm orders={orders.map((order) => ({ id: order.id, label: `${order.orderNo} · ${order.itemsSummary}` }))} />
    </main>
  );
}

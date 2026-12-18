import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';

import { getSessionUser } from '@/lib/auth/session';
import { findUserById } from '@/lib/db/users';

export const metadata: Metadata = {
  title: '마이페이지',
};

export const dynamic = 'force-dynamic';

export default async function MyPage() {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    redirect('/login');
  }

  const user = await findUserById(sessionUser.id);

  return (
    <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-10">
      <h1 className="mb-6 text-xl font-bold text-gray-900 sm:text-2xl">마이페이지</h1>

      <section className="mb-6 rounded-lg border border-gray-200 p-4.5">
        <p className="font-medium text-gray-900">{user?.name ?? sessionUser.name}</p>
        <p className="mt-1 text-sm text-gray-500">{user?.email ?? sessionUser.email}</p>
      </section>

      <nav className="flex flex-col divide-y divide-gray-100 rounded-lg border border-gray-200">
        <Link
          href="/mypage/orders"
          className="flex items-center justify-between px-4.5 py-4 text-sm font-medium text-gray-800 hover:bg-gray-50"
        >
          주문내역 조회
          <span aria-hidden className="text-gray-400">
            →
          </span>
        </Link>
        <Link
          href="/mypage/profile"
          className="flex items-center justify-between px-4.5 py-4 text-sm font-medium text-gray-800 hover:bg-gray-50"
        >
          프로필 수정
          <span aria-hidden className="text-gray-400">
            →
          </span>
        </Link>
        <Link
          href="/mypage/addresses"
          className="flex items-center justify-between px-4.5 py-4 text-sm font-medium text-gray-800 hover:bg-gray-50"
        >
          배송지 관리
          <span aria-hidden className="text-gray-400">
            →
          </span>
        </Link>
        <Link
          href="/mypage/inquiries"
          className="flex items-center justify-between px-4.5 py-4 text-sm font-medium text-gray-800 hover:bg-gray-50"
        >
          1:1 문의
          <span aria-hidden className="text-gray-400">
            →
          </span>
        </Link>
      </nav>
    </main>
  );
}

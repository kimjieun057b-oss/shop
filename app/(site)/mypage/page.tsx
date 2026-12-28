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
    <main className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-12">
      <h1 className="mb-8 text-xl font-semibold tracking-tight text-neutral-900 sm:text-2xl">
        마이페이지
      </h1>

      <section className="mb-8 border-b border-neutral-200 pb-6">
        <p className="font-medium text-neutral-900">{user?.name ?? sessionUser.name}</p>
        <p className="mt-1 text-sm text-neutral-500">{user?.email ?? sessionUser.email}</p>
      </section>

      <nav className="flex flex-col divide-y divide-neutral-200 border-y border-neutral-200">
        <Link
          href="/mypage/orders"
          className="flex items-center justify-between py-4 text-sm text-neutral-800 hover:text-black"
        >
          주문내역 조회
          <span aria-hidden className="text-neutral-400">
            →
          </span>
        </Link>
        <Link
          href="/mypage/profile"
          className="flex items-center justify-between py-4 text-sm text-neutral-800 hover:text-black"
        >
          프로필 수정
          <span aria-hidden className="text-neutral-400">
            →
          </span>
        </Link>
        <Link
          href="/mypage/addresses"
          className="flex items-center justify-between py-4 text-sm text-neutral-800 hover:text-black"
        >
          배송지 관리
          <span aria-hidden className="text-neutral-400">
            →
          </span>
        </Link>
        <Link
          href="/mypage/reviews"
          className="flex items-center justify-between py-4 text-sm text-neutral-800 hover:text-black"
        >
          내가 쓴 리뷰
          <span aria-hidden className="text-neutral-400">
            →
          </span>
        </Link>
        <Link
          href="/mypage/inquiries"
          className="flex items-center justify-between py-4 text-sm text-neutral-800 hover:text-black"
        >
          1:1 문의
          <span aria-hidden className="text-neutral-400">
            →
          </span>
        </Link>
      </nav>
    </main>
  );
}

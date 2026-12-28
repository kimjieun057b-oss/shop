import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';

import { Button } from '@/components/common/Button';
import { getSessionUser } from '@/lib/auth/session';
import { getInquiriesForUser } from '@/lib/db/cs-inquiries';

export const metadata: Metadata = {
  title: '1:1 문의',
};

export const dynamic = 'force-dynamic';

export default async function MyInquiriesPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect('/login');
  }

  const inquiries = await getInquiriesForUser(user.id);

  return (
    <main className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-12">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-xl font-semibold tracking-tight text-neutral-900 sm:text-2xl">
          1:1 문의
        </h1>
        <Link href="/mypage/inquiries/new">
          <Button variant="shopPrimary" size="small">
            문의하기
          </Button>
        </Link>
      </div>

      {inquiries.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-24 text-center">
          <p className="text-sm text-neutral-500">문의 내역이 없습니다.</p>
          <Link
            href="/mypage/inquiries/new"
            className="text-sm font-medium text-neutral-900 underline underline-offset-2 hover:text-black"
          >
            1:1 문의하기
          </Link>
        </div>
      ) : (
        <ul className="border-t border-neutral-200">
          {inquiries.map((inquiry) => (
            <li key={inquiry.id} className="border-b border-neutral-200">
              <Link
                href={`/mypage/inquiries/${inquiry.id}`}
                className="flex flex-col gap-2 py-4 hover:text-neutral-500"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs text-neutral-400">
                    {inquiry.createdAt} · {inquiry.type}
                  </span>
                  <span className="text-xs font-semibold tracking-wide text-neutral-900 uppercase">
                    {inquiry.status}
                  </span>
                </div>
                <span className="text-sm text-neutral-900">{inquiry.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

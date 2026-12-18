import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';

import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { getSessionUser } from '@/lib/auth/session';
import { getInquiriesForUser } from '@/lib/db/cs-inquiries';
import type { CSInquiryStatus } from '@/app/(admin)/operate-admin/cs/_components/types';

export const metadata: Metadata = {
  title: '1:1 문의',
};

export const dynamic = 'force-dynamic';

const STATUS_BADGE_VARIANT: Record<CSInquiryStatus, 'default' | 'warning'> = {
  답변대기: 'warning',
  답변완료: 'default',
};

export default async function MyInquiriesPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect('/login');
  }

  const inquiries = await getInquiriesForUser(user.id);

  return (
    <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">1:1 문의</h1>
        <Link href="/mypage/inquiries/new">
          <Button size="small">문의하기</Button>
        </Link>
      </div>

      {inquiries.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-20 text-center">
          <p className="text-gray-500">문의 내역이 없습니다.</p>
          <Link href="/mypage/inquiries/new" className="text-sm text-primary underline">
            1:1 문의하기
          </Link>
        </div>
      ) : (
        <div className="flex flex-col divide-y divide-gray-100 rounded-lg border border-gray-200">
          {inquiries.map((inquiry) => (
            <Link
              key={inquiry.id}
              href={`/mypage/inquiries/${inquiry.id}`}
              className="flex flex-col gap-2 p-4.5 hover:bg-gray-50"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">
                  {inquiry.createdAt} · {inquiry.type}
                </span>
                <Badge variant={STATUS_BADGE_VARIANT[inquiry.status]}>{inquiry.status}</Badge>
              </div>
              <span className="text-sm font-medium text-gray-900">{inquiry.title}</span>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}

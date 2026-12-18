import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';

import { Badge } from '@/components/common/Badge';
import { getSessionUser } from '@/lib/auth/session';
import { getInquiryById } from '@/lib/db/cs-inquiries';
import type { CSInquiryStatus } from '@/app/(admin)/operate-admin/cs/_components/types';

export const metadata: Metadata = {
  title: '1:1 문의 상세',
};

export const dynamic = 'force-dynamic';

const STATUS_BADGE_VARIANT: Record<CSInquiryStatus, 'default' | 'warning'> = {
  답변대기: 'warning',
  답변완료: 'default',
};

type MyInquiryDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function MyInquiryDetailPage({ params }: MyInquiryDetailPageProps) {
  const user = await getSessionUser();
  if (!user) {
    redirect('/login');
  }

  const { id } = await params;
  const inquiry = await getInquiryById(user.id, Number(id));

  if (!inquiry) {
    notFound();
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">1:1 문의 상세</h1>
        <Link href="/mypage/inquiries" className="text-sm text-gray-500 underline">
          목록으로
        </Link>
      </div>

      <div className="flex flex-col gap-4 rounded-lg border border-gray-200 p-4.5 sm:p-5">
        <div className="flex flex-wrap items-center gap-2 text-sm text-gray-400">
          <Badge variant="default">{inquiry.type}</Badge>
          <Badge variant={STATUS_BADGE_VARIANT[inquiry.status]}>{inquiry.status}</Badge>
          <span>{inquiry.createdAt}</span>
          {inquiry.orderNo && <span className="tabular-nums">주문번호 {inquiry.orderNo}</span>}
        </div>

        <div>
          <h2 className="font-semibold text-gray-900">{inquiry.title}</h2>
          <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-gray-700">
            {inquiry.content}
          </p>
        </div>

        {inquiry.adminReply ? (
          <div className="rounded-md border border-gray-200 bg-gray-50 p-3.5">
            <div className="mb-1.5 flex items-center justify-between text-sm font-medium text-gray-700">
              <span>답변</span>
              {inquiry.repliedAt && <span className="text-gray-400">{inquiry.repliedAt}</span>}
            </div>
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-gray-700">
              {inquiry.adminReply}
            </p>
          </div>
        ) : (
          <p className="text-sm text-gray-400">아직 답변이 등록되지 않았습니다.</p>
        )}
      </div>
    </main>
  );
}

import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';

import { getSessionUser } from '@/lib/auth/session';
import { getInquiryById } from '@/lib/db/cs-inquiries';

export const metadata: Metadata = {
  title: '1:1 문의 상세',
};

export const dynamic = 'force-dynamic';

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
    <main className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-12">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-xl font-semibold tracking-tight text-neutral-900 sm:text-2xl">
          1:1 문의 상세
        </h1>
        <Link href="/mypage/inquiries" className="text-sm text-neutral-500 underline hover:text-black">
          목록으로
        </Link>
      </div>

      <div className="flex flex-col gap-4 border-t border-neutral-200 pt-6">
        <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-400">
          <span className="font-semibold tracking-wide text-neutral-900 uppercase">
            {inquiry.type}
          </span>
          <span className="font-semibold tracking-wide text-neutral-900 uppercase">
            {inquiry.status}
          </span>
          <span>{inquiry.createdAt}</span>
          {inquiry.orderNo && <span className="tabular-nums">주문번호 {inquiry.orderNo}</span>}
        </div>

        <div>
          <h2 className="font-semibold text-neutral-900">{inquiry.title}</h2>
          <p className="mt-2 text-sm leading-relaxed whitespace-pre-wrap text-neutral-700">
            {inquiry.content}
          </p>
        </div>

        {inquiry.adminReply ? (
          <div className="border border-neutral-200 p-3.5">
            <div className="mb-1.5 flex items-center justify-between text-sm font-medium text-neutral-700">
              <span>답변</span>
              {inquiry.repliedAt && <span className="text-neutral-400">{inquiry.repliedAt}</span>}
            </div>
            <p className="text-sm leading-relaxed whitespace-pre-wrap text-neutral-700">
              {inquiry.adminReply}
            </p>
          </div>
        ) : (
          <p className="text-sm text-neutral-400">아직 답변이 등록되지 않았습니다.</p>
        )}
      </div>
    </main>
  );
}

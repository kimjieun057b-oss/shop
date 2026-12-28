import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { getFaqById } from '@/lib/db/faqs';

export const dynamic = 'force-dynamic';

type FaqDetailPageProps = {
  params: Promise<{ id: string }>;
};

function formatDate(value: string) {
  return value.slice(0, 10).replaceAll('-', '.');
}

export async function generateMetadata({ params }: FaqDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const faq = await getFaqById(Number(id));
  return { title: faq ? faq.title : 'FAQ' };
}

export default async function FaqDetailPage({ params }: FaqDetailPageProps) {
  const { id } = await params;
  const faq = await getFaqById(Number(id));

  if (!faq) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12">
      <div className="border-b border-neutral-200 pb-6">
        {faq.isPinned && (
          <span className="mb-2 block text-xs font-semibold tracking-wide text-neutral-900 uppercase">
            공지
          </span>
        )}
        <h1 className="text-lg font-semibold tracking-tight text-neutral-900 sm:text-xl">
          {faq.title}
        </h1>
        <p className="mt-2 text-xs text-neutral-400">{formatDate(faq.createdAt)}</p>
      </div>

      <p className="py-8 text-sm leading-relaxed whitespace-pre-line text-neutral-700">
        {faq.content}
      </p>

      <Link
        href="/faqs"
        className="inline-block border-t border-neutral-200 pt-6 text-sm text-neutral-500 hover:text-black"
      >
        목록으로
      </Link>
    </div>
  );
}

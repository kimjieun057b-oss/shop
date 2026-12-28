import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { getFaqById } from '@/lib/db/faqs';

import { FaqForm } from '../../_components/FaqForm';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '스토어 관리자 · FAQ 수정',
};

type FaqEditPageProps = {
  params: Promise<{ id: string }>;
};

export default async function FaqEditPage({ params }: FaqEditPageProps) {
  const { id } = await params;
  const faq = await getFaqById(Number(id));

  if (!faq) {
    notFound();
  }

  return (
    <FaqForm
      mode="edit"
      faqId={faq.id}
      initialValues={{
        title: faq.title,
        content: faq.content,
        isPinned: faq.isPinned,
      }}
    />
  );
}

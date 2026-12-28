import type { Metadata } from 'next';

import { getFaqs } from '@/lib/db/faqs';

import { FaqsPageClient } from './_components/FaqsPageClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '스토어 관리자 · FAQ관리',
};

export default async function FaqsPage() {
  const faqs = await getFaqs();

  return <FaqsPageClient faqs={faqs} />;
}

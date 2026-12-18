import type { Metadata } from 'next';

import { getInquiriesForAdmin } from '@/lib/db/cs-inquiries';

import { CsPageClient } from './_components/CsPageClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '스토어 관리자 · CS관리',
};

export default async function CsPage() {
  const inquiries = await getInquiriesForAdmin();

  return <CsPageClient inquiries={inquiries} />;
}

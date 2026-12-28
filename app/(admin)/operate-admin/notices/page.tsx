import type { Metadata } from 'next';

import { getNotices } from '@/lib/db/notices';
import { getPolicyDocuments } from '@/lib/db/policies';

import { NoticesPageClient } from './_components/NoticesPageClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '스토어 관리자 · 공지사항관리',
};

export default async function NoticesPage() {
  const [notices, policies] = await Promise.all([getNotices(), getPolicyDocuments()]);

  return <NoticesPageClient notices={notices} policies={policies} />;
}

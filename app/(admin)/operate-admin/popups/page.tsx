import type { Metadata } from 'next';

import { getPopups } from '@/lib/db/popups';

import { PopupsPageClient } from './_components/PopupsPageClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '스토어 관리자 · 팝업관리',
};

export default async function PopupsPage() {
  const popups = await getPopups();

  return <PopupsPageClient popups={popups} />;
}

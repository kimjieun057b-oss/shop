import type { Metadata } from 'next';

import popupsData from '@/data/popups.json';

import { PopupsPageClient } from './_components/PopupsPageClient';
import type { PopupListItem } from './_components/types';

export const metadata: Metadata = {
  title: '스토어 관리자 · 팝업관리',
};

export default function PopupsPage() {
  const popups: PopupListItem[] = popupsData;

  return <PopupsPageClient popups={popups} />;
}

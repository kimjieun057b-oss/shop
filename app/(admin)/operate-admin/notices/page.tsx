import type { Metadata } from 'next';

import noticesData from '@/data/notices.json';

import { NoticesPageClient } from './_components/NoticesPageClient';
import type { NoticeListItem } from './_components/types';

export const metadata: Metadata = {
  title: '스토어 관리자 · 공지사항관리',
};

export default function NoticesPage() {
  const notices: NoticeListItem[] = noticesData;

  return <NoticesPageClient notices={notices} />;
}

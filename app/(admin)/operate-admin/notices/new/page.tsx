import type { Metadata } from 'next';

import { NoticeForm } from '../_components/NoticeForm';

export const metadata: Metadata = {
  title: '스토어 관리자 · 공지사항 등록',
};

export default function NoticeNewPage() {
  return <NoticeForm mode="create" />;
}

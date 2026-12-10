import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import noticesData from '@/data/notices.json';

import { NoticeForm } from '../../_components/NoticeForm';

export const metadata: Metadata = {
  title: '스토어 관리자 · 공지사항 수정',
};

type NoticeEditPageProps = {
  params: Promise<{ id: string }>;
};

export default async function NoticeEditPage({ params }: NoticeEditPageProps) {
  const { id } = await params;
  const notice = noticesData.find((item) => item.id === Number(id));

  if (!notice) {
    notFound();
  }

  return (
    <NoticeForm
      mode="edit"
      initialValues={{
        title: notice.title,
        content: notice.content,
        isPinned: notice.isPinned,
      }}
    />
  );
}

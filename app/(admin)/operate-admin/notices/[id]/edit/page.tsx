import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { getNoticeById } from '@/lib/db/notices';

import { NoticeForm } from '../../_components/NoticeForm';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '스토어 관리자 · 공지사항 수정',
};

type NoticeEditPageProps = {
  params: Promise<{ id: string }>;
};

export default async function NoticeEditPage({ params }: NoticeEditPageProps) {
  const { id } = await params;
  const notice = await getNoticeById(Number(id));

  if (!notice) {
    notFound();
  }

  return (
    <NoticeForm
      mode="edit"
      noticeId={notice.id}
      initialValues={{
        title: notice.title,
        content: notice.content,
        isPinned: notice.isPinned,
      }}
    />
  );
}

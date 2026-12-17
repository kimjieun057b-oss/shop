import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import popupsData from '@/data/popups.json';

import { PopupForm } from '../../_components/PopupForm';

export const metadata: Metadata = {
  title: '스토어 관리자 · 팝업 수정',
};

type PopupEditPageProps = {
  params: Promise<{ id: string }>;
};

export default async function PopupEditPage({ params }: PopupEditPageProps) {
  const { id } = await params;
  const popup = popupsData.find((item) => item.id === Number(id));

  if (!popup) {
    notFound();
  }

  return (
    <PopupForm
      mode="edit"
      initialValues={{
        title: popup.title,
        imageFileName: popup.imageFileName,
        linkUrl: popup.linkUrl,
        startDate: popup.startDate,
        endDate: popup.endDate,
        isActive: popup.isActive,
        sortOrder: String(popup.sortOrder),
      }}
    />
  );
}

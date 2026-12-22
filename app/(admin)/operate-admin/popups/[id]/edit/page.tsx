import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { getPopupById } from '@/lib/db/popups';

import { PopupForm } from '../../_components/PopupForm';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '스토어 관리자 · 팝업 수정',
};

type PopupEditPageProps = {
  params: Promise<{ id: string }>;
};

export default async function PopupEditPage({ params }: PopupEditPageProps) {
  const { id } = await params;
  const popup = await getPopupById(Number(id));

  if (!popup) {
    notFound();
  }

  return (
    <PopupForm
      mode="edit"
      popupId={popup.id}
      initialValues={{
        title: popup.title,
        imageFileName: '',
        imagePreviewUrl: popup.imageFileName,
        linkUrl: popup.linkUrl,
        startDate: popup.startDate,
        endDate: popup.endDate,
        isActive: popup.isActive,
        sortOrder: String(popup.sortOrder),
      }}
    />
  );
}

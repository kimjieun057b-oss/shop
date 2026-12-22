import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { getEventById } from '@/lib/db/events';

import { EventForm } from '../../_components/EventForm';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '스토어 관리자 · 이벤트 수정',
};

type EventEditPageProps = {
  params: Promise<{ id: string }>;
};

export default async function EventEditPage({ params }: EventEditPageProps) {
  const { id } = await params;
  const event = await getEventById(Number(id));

  if (!event) {
    notFound();
  }

  return (
    <EventForm
      mode="edit"
      eventId={event.id}
      initialValues={{
        title: event.title,
        thumbnailFileName: '',
        thumbnailPreviewUrl: event.thumbnailFileName,
        content: event.content,
        startDate: event.startDate,
        endDate: event.endDate,
        isVisible: event.isVisible,
      }}
    />
  );
}

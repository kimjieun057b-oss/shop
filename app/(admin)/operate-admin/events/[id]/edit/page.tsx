import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import eventsData from '@/data/events.json';

import { EventForm } from '../../_components/EventForm';

export const metadata: Metadata = {
  title: '스토어 관리자 · 이벤트 수정',
};

type EventEditPageProps = {
  params: Promise<{ id: string }>;
};

export default async function EventEditPage({ params }: EventEditPageProps) {
  const { id } = await params;
  const event = eventsData.find((item) => item.id === Number(id));

  if (!event) {
    notFound();
  }

  return (
    <EventForm
      mode="edit"
      initialValues={{
        title: event.title,
        thumbnailFileName: event.thumbnailFileName,
        content: event.content,
        startDate: event.startDate,
        endDate: event.endDate,
        isVisible: event.isVisible,
      }}
    />
  );
}

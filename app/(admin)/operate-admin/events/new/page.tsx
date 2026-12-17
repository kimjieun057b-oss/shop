import type { Metadata } from 'next';

import { EventForm } from '../_components/EventForm';

export const metadata: Metadata = {
  title: '스토어 관리자 · 이벤트 등록',
};

export default function EventNewPage() {
  return <EventForm mode="create" />;
}

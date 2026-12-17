import type { Metadata } from 'next';

import eventsData from '@/data/events.json';

import { EventsPageClient } from './_components/EventsPageClient';
import type { EventListItem } from './_components/types';

export const metadata: Metadata = {
  title: '스토어 관리자 · 이벤트관리',
};

export default function EventsPage() {
  const events: EventListItem[] = eventsData;

  return <EventsPageClient events={events} />;
}

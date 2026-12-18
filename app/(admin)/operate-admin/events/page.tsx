import type { Metadata } from 'next';

import { getEvents } from '@/lib/db/events';

import { EventsPageClient } from './_components/EventsPageClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '스토어 관리자 · 이벤트관리',
};

export default async function EventsPage() {
  const events = await getEvents();

  return <EventsPageClient events={events} />;
}

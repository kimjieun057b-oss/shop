import { getDb } from '@/lib/cloudflare';

import type { EventFormValues, EventListItem } from '@/app/(admin)/operate-admin/events/_components/types';

type EventRow = {
  id: number;
  title: string;
  thumbnail_file_name: string;
  content: string;
  start_date: string;
  end_date: string;
  is_visible: number;
  created_at: string;
  updated_at: string;
};

function toEventListItem(row: EventRow): EventListItem {
  return {
    id: row.id,
    title: row.title,
    thumbnailFileName: row.thumbnail_file_name,
    content: row.content,
    startDate: row.start_date,
    endDate: row.end_date,
    isVisible: row.is_visible === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function getEvents(): Promise<EventListItem[]> {
  const db = await getDb();
  const { results } = await db.prepare('SELECT * FROM events ORDER BY created_at DESC').all<EventRow>();
  return results.map(toEventListItem);
}

async function getEventById(id: number): Promise<EventListItem | null> {
  const db = await getDb();
  const row = await db.prepare('SELECT * FROM events WHERE id = ?').bind(id).first<EventRow>();
  return row ? toEventListItem(row) : null;
}

async function createEvent(values: EventFormValues): Promise<void> {
  const db = await getDb();
  await db.prepare(
    `INSERT INTO events (title, thumbnail_file_name, content, start_date, end_date, is_visible)
     VALUES (?, ?, ?, ?, ?, ?)`
  )
    .bind(
      values.title.trim(),
      values.thumbnailFileName,
      values.content.trim(),
      values.startDate.trim(),
      values.endDate.trim(),
      values.isVisible ? 1 : 0
    )
    .run();
}

async function updateEvent(id: number, values: EventFormValues): Promise<void> {
  const db = await getDb();
  await db.prepare(
    `UPDATE events
     SET title = ?, thumbnail_file_name = ?, content = ?, start_date = ?, end_date = ?, is_visible = ?, updated_at = CURRENT_TIMESTAMP
     WHERE id = ?`
  )
    .bind(
      values.title.trim(),
      values.thumbnailFileName,
      values.content.trim(),
      values.startDate.trim(),
      values.endDate.trim(),
      values.isVisible ? 1 : 0,
      id
    )
    .run();
}

async function deleteEvent(id: number): Promise<void> {
  const db = await getDb();
  await db.prepare('DELETE FROM events WHERE id = ?').bind(id).run();
}

async function setEventVisible(id: number, isVisible: boolean): Promise<void> {
  const db = await getDb();
  await db.prepare('UPDATE events SET is_visible = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
    .bind(isVisible ? 1 : 0, id)
    .run();
}

export { createEvent, deleteEvent, getEventById, getEvents, setEventVisible, updateEvent };

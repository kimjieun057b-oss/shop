import { getDb } from '@/lib/cloudflare';

import type { PopupFormValues, PopupListItem } from '@/app/(admin)/operate-admin/popups/_components/types';

type PopupRow = {
  id: number;
  title: string;
  image_file_name: string;
  link_url: string;
  start_date: string;
  end_date: string;
  is_active: number;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

function toPopupListItem(row: PopupRow): PopupListItem {
  return {
    id: row.id,
    title: row.title,
    imageFileName: row.image_file_name,
    linkUrl: row.link_url,
    startDate: row.start_date,
    endDate: row.end_date,
    isActive: row.is_active === 1,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function getPopups(): Promise<PopupListItem[]> {
  const db = await getDb();
  const { results } = await db.prepare('SELECT * FROM popups ORDER BY sort_order ASC').all<PopupRow>();
  return results.map(toPopupListItem);
}

async function getPopupById(id: number): Promise<PopupListItem | null> {
  const db = await getDb();
  const row = await db.prepare('SELECT * FROM popups WHERE id = ?').bind(id).first<PopupRow>();
  return row ? toPopupListItem(row) : null;
}

async function createPopup(values: PopupFormValues): Promise<void> {
  const db = await getDb();
  await db.prepare(
    `INSERT INTO popups (title, image_file_name, link_url, start_date, end_date, is_active, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(
      values.title.trim(),
      values.imageFileName,
      values.linkUrl.trim(),
      values.startDate.trim(),
      values.endDate.trim(),
      values.isActive ? 1 : 0,
      Number(values.sortOrder) || 1
    )
    .run();
}

async function updatePopup(id: number, values: PopupFormValues): Promise<void> {
  const db = await getDb();
  await db.prepare(
    `UPDATE popups
     SET title = ?, image_file_name = ?, link_url = ?, start_date = ?, end_date = ?, is_active = ?, sort_order = ?, updated_at = CURRENT_TIMESTAMP
     WHERE id = ?`
  )
    .bind(
      values.title.trim(),
      values.imageFileName,
      values.linkUrl.trim(),
      values.startDate.trim(),
      values.endDate.trim(),
      values.isActive ? 1 : 0,
      Number(values.sortOrder) || 1,
      id
    )
    .run();
}

async function deletePopup(id: number): Promise<void> {
  const db = await getDb();
  await db.prepare('DELETE FROM popups WHERE id = ?').bind(id).run();
}

async function setPopupActive(id: number, isActive: boolean): Promise<void> {
  const db = await getDb();
  await db.prepare('UPDATE popups SET is_active = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
    .bind(isActive ? 1 : 0, id)
    .run();
}

export { createPopup, deletePopup, getPopupById, getPopups, setPopupActive, updatePopup };

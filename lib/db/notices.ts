import { getDb } from '@/lib/cloudflare';

import type { NoticeFormValues, NoticeListItem } from '@/app/(admin)/operate-admin/notices/_components/types';

type NoticeRow = {
  id: number;
  title: string;
  content: string;
  is_pinned: number;
  created_at: string;
  updated_at: string;
};

function toNoticeListItem(row: NoticeRow): NoticeListItem {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    isPinned: row.is_pinned === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function getNotices(): Promise<NoticeListItem[]> {
  const db = await getDb();
  const { results } = await db.prepare('SELECT * FROM notices ORDER BY created_at DESC').all<NoticeRow>();
  return results.map(toNoticeListItem);
}

// 쇼핑몰 고객 화면(공지사항 목록)용. 공지사항은 숨김 상태가 없어 전부 노출 대상이며,
// 고정(is_pinned) 글을 최신순보다 앞에 둔다.
async function getPublicNotices(): Promise<NoticeListItem[]> {
  const db = await getDb();
  const { results } = await db
    .prepare('SELECT * FROM notices ORDER BY is_pinned DESC, created_at DESC')
    .all<NoticeRow>();
  return results.map(toNoticeListItem);
}

async function getNoticeById(id: number): Promise<NoticeListItem | null> {
  const db = await getDb();
  const row = await db.prepare('SELECT * FROM notices WHERE id = ?').bind(id).first<NoticeRow>();
  return row ? toNoticeListItem(row) : null;
}

async function createNotice(values: NoticeFormValues): Promise<void> {
  const db = await getDb();
  await db.prepare('INSERT INTO notices (title, content, is_pinned) VALUES (?, ?, ?)')
    .bind(values.title.trim(), values.content.trim(), values.isPinned ? 1 : 0)
    .run();
}

async function updateNotice(id: number, values: NoticeFormValues): Promise<void> {
  const db = await getDb();
  await db.prepare(
    'UPDATE notices SET title = ?, content = ?, is_pinned = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?'
  )
    .bind(values.title.trim(), values.content.trim(), values.isPinned ? 1 : 0, id)
    .run();
}

async function deleteNotice(id: number): Promise<void> {
  const db = await getDb();
  await db.prepare('DELETE FROM notices WHERE id = ?').bind(id).run();
}

async function setNoticePinned(id: number, isPinned: boolean): Promise<void> {
  const db = await getDb();
  await db.prepare('UPDATE notices SET is_pinned = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
    .bind(isPinned ? 1 : 0, id)
    .run();
}

export {
  createNotice,
  deleteNotice,
  getNoticeById,
  getNotices,
  getPublicNotices,
  setNoticePinned,
  updateNotice,
};

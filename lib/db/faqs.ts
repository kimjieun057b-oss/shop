import { getDb } from '@/lib/cloudflare';

import type { FaqFormValues, FaqListItem } from '@/app/(admin)/operate-admin/faqs/_components/types';

type FaqRow = {
  id: number;
  title: string;
  content: string;
  is_pinned: number;
  created_at: string;
  updated_at: string;
};

function toFaqListItem(row: FaqRow): FaqListItem {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    isPinned: row.is_pinned === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function getFaqs(): Promise<FaqListItem[]> {
  const db = await getDb();
  const { results } = await db.prepare('SELECT * FROM faqs ORDER BY created_at DESC').all<FaqRow>();
  return results.map(toFaqListItem);
}

// 쇼핑몰 고객 화면(FAQ 목록)용. 공지사항과 동일하게 숨김 상태가 없어 전부 노출 대상이며,
// 고정(is_pinned) 글을 최신순보다 앞에 둔다.
async function getPublicFaqs(): Promise<FaqListItem[]> {
  const db = await getDb();
  const { results } = await db
    .prepare('SELECT * FROM faqs ORDER BY is_pinned DESC, created_at DESC')
    .all<FaqRow>();
  return results.map(toFaqListItem);
}

async function getFaqById(id: number): Promise<FaqListItem | null> {
  const db = await getDb();
  const row = await db.prepare('SELECT * FROM faqs WHERE id = ?').bind(id).first<FaqRow>();
  return row ? toFaqListItem(row) : null;
}

async function createFaq(values: FaqFormValues): Promise<void> {
  const db = await getDb();
  await db.prepare('INSERT INTO faqs (title, content, is_pinned) VALUES (?, ?, ?)')
    .bind(values.title.trim(), values.content.trim(), values.isPinned ? 1 : 0)
    .run();
}

async function updateFaq(id: number, values: FaqFormValues): Promise<void> {
  const db = await getDb();
  await db.prepare(
    'UPDATE faqs SET title = ?, content = ?, is_pinned = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?'
  )
    .bind(values.title.trim(), values.content.trim(), values.isPinned ? 1 : 0, id)
    .run();
}

async function deleteFaq(id: number): Promise<void> {
  const db = await getDb();
  await db.prepare('DELETE FROM faqs WHERE id = ?').bind(id).run();
}

async function setFaqPinned(id: number, isPinned: boolean): Promise<void> {
  const db = await getDb();
  await db.prepare('UPDATE faqs SET is_pinned = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
    .bind(isPinned ? 1 : 0, id)
    .run();
}

export {
  createFaq,
  deleteFaq,
  getFaqById,
  getFaqs,
  getPublicFaqs,
  setFaqPinned,
  updateFaq,
};

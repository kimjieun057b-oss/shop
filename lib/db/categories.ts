import { getDb } from '@/lib/cloudflare';

import type {
  CategoryFormValues,
  CategoryListItem,
  CategoryStatus,
} from '@/app/(admin)/operate-admin/products/categories/_components/types';
import type { CategoryOption } from '@/app/(admin)/operate-admin/products/_components/types';

type CategoryRow = {
  id: number;
  name: string;
  sort_order: number;
  status: CategoryStatus;
  product_count: number;
};

function toCategoryListItem(row: CategoryRow): CategoryListItem {
  return {
    id: row.id,
    name: row.name,
    sortOrder: row.sort_order,
    status: row.status,
    productCount: row.product_count,
  };
}

async function getCategories(): Promise<CategoryListItem[]> {
  const db = await getDb();
  const { results } = await db
    .prepare(
      `SELECT c.id, c.name, c.sort_order, c.status, COUNT(p.id) AS product_count
       FROM categories c
       LEFT JOIN products p ON p.category_id = c.id
       GROUP BY c.id
       ORDER BY c.sort_order ASC`
    )
    .all<CategoryRow>();
  return results.map(toCategoryListItem);
}

// 상품 등록/수정 폼의 카테고리 선택지. includeCategoryId를 넘기면 '숨김' 상태여도
// 현재 상품에 지정된 카테고리는 선택지에서 빠지지 않도록 포함한다.
async function getCategoryOptions(includeCategoryId?: number): Promise<CategoryOption[]> {
  const db = await getDb();
  const { results } = await db
    .prepare(
      `SELECT id, name FROM categories WHERE status = '사용' OR id = ? ORDER BY sort_order ASC`
    )
    .bind(includeCategoryId ?? -1)
    .all<CategoryOption>();
  return results;
}

async function createCategory(values: CategoryFormValues): Promise<number> {
  const db = await getDb();
  const row = await db
    .prepare('INSERT INTO categories (name, sort_order, status) VALUES (?, ?, ?) RETURNING id')
    .bind(values.name.trim(), Number(values.sortOrder) || 1, values.status)
    .first<{ id: number }>();
  return row!.id;
}

async function updateCategory(id: number, values: CategoryFormValues): Promise<void> {
  const db = await getDb();
  await db
    .prepare('UPDATE categories SET name = ?, sort_order = ?, status = ? WHERE id = ?')
    .bind(values.name.trim(), Number(values.sortOrder) || 1, values.status, id)
    .run();
}

async function setCategoryStatus(id: number, status: CategoryStatus): Promise<void> {
  const db = await getDb();
  await db.prepare('UPDATE categories SET status = ? WHERE id = ?').bind(status, id).run();
}

// 등록된 상품이 있는 카테고리는 삭제할 수 없다. 호출하는 쪽(Server Action)에서
// productCount를 먼저 확인하지만, 동시성 문제에 대비해 여기서도 한 번 더 확인한다.
async function deleteCategory(id: number): Promise<void> {
  const db = await getDb();
  const row = await db
    .prepare('SELECT COUNT(*) AS count FROM products WHERE category_id = ?')
    .bind(id)
    .first<{ count: number }>();
  if ((row?.count ?? 0) > 0) {
    throw new Error('등록된 상품이 있는 카테고리는 삭제할 수 없습니다.');
  }
  await db.prepare('DELETE FROM categories WHERE id = ?').bind(id).run();
}

export {
  createCategory,
  deleteCategory,
  getCategories,
  getCategoryOptions,
  setCategoryStatus,
  updateCategory,
};

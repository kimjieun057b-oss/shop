import { getDb } from '@/lib/cloudflare';

export type RecentViewItem = {
  productId: number;
  name: string;
  thumbnailUrl: string;
  price: number;
  discountPrice: number | null;
};

type RecentViewRow = {
  product_id: number;
  name: string;
  thumbnail_url: string;
  price: number;
  discount_price: number | null;
};

function toRecentViewItem(row: RecentViewRow): RecentViewItem {
  return {
    productId: row.product_id,
    name: row.name,
    thumbnailUrl: row.thumbnail_url,
    price: row.price,
    discountPrice: row.discount_price,
  };
}

// 상품상세 조회 시마다 호출한다. 같은 상품을 다시 보면 viewed_at만 갱신된다.
async function recordProductView(userId: number, productId: number): Promise<void> {
  const db = await getDb();
  await db
    .prepare(
      `INSERT INTO recent_views (user_id, product_id, viewed_at) VALUES (?, ?, CURRENT_TIMESTAMP)
       ON CONFLICT (user_id, product_id) DO UPDATE SET viewed_at = CURRENT_TIMESTAMP`
    )
    .bind(userId, productId)
    .run();
}

async function getRecentViewsForUser(userId: number, limit = 20): Promise<RecentViewItem[]> {
  const db = await getDb();
  const { results } = await db
    .prepare(
      `SELECT r.product_id, p.name, p.thumbnail_url, p.price, p.discount_price
       FROM recent_views r
       JOIN products p ON p.id = r.product_id
       WHERE r.user_id = ?
       ORDER BY r.viewed_at DESC
       LIMIT ?`
    )
    .bind(userId, limit)
    .all<RecentViewRow>();
  return results.map(toRecentViewItem);
}

async function removeRecentView(userId: number, productId: number): Promise<void> {
  const db = await getDb();
  await db.prepare('DELETE FROM recent_views WHERE user_id = ? AND product_id = ?').bind(userId, productId).run();
}

async function clearRecentViews(userId: number): Promise<void> {
  const db = await getDb();
  await db.prepare('DELETE FROM recent_views WHERE user_id = ?').bind(userId).run();
}

export { clearRecentViews, getRecentViewsForUser, recordProductView, removeRecentView };

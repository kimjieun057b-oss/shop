import { getDb } from '@/lib/cloudflare';

export type WishlistItem = {
  id: number;
  productId: number;
  name: string;
  thumbnailUrl: string;
  price: number;
  discountPrice: number | null;
};

type WishlistRow = {
  id: number;
  product_id: number;
  name: string;
  thumbnail_url: string;
  price: number;
  discount_price: number | null;
};

function toWishlistItem(row: WishlistRow): WishlistItem {
  return {
    id: row.id,
    productId: row.product_id,
    name: row.name,
    thumbnailUrl: row.thumbnail_url,
    price: row.price,
    discountPrice: row.discount_price,
  };
}

async function getWishlistForUser(userId: number): Promise<WishlistItem[]> {
  const db = await getDb();
  const { results } = await db
    .prepare(
      `SELECT w.id, w.product_id, p.name, p.thumbnail_url, p.price, p.discount_price
       FROM wishlists w
       JOIN products p ON p.id = w.product_id
       WHERE w.user_id = ?
       ORDER BY w.id DESC`
    )
    .bind(userId)
    .all<WishlistRow>();
  return results.map(toWishlistItem);
}

// 상품 카드에 하트 버튼의 초기 상태를 표시할 때, 화면에 보이는 상품 id들만 한 번에 조회한다.
async function getWishlistedProductIds(userId: number, productIds: number[]): Promise<Set<number>> {
  if (productIds.length === 0) return new Set();
  const db = await getDb();
  const placeholders = productIds.map(() => '?').join(', ');
  const { results } = await db
    .prepare(`SELECT product_id FROM wishlists WHERE user_id = ? AND product_id IN (${placeholders})`)
    .bind(userId, ...productIds)
    .all<{ product_id: number }>();
  return new Set(results.map((row) => row.product_id));
}

async function isProductWishlisted(userId: number, productId: number): Promise<boolean> {
  const db = await getDb();
  const row = await db
    .prepare('SELECT id FROM wishlists WHERE user_id = ? AND product_id = ?')
    .bind(userId, productId)
    .first();
  return row != null;
}

async function addToWishlist(userId: number, productId: number): Promise<void> {
  const db = await getDb();
  await db
    .prepare(
      `INSERT INTO wishlists (user_id, product_id) VALUES (?, ?)
       ON CONFLICT (user_id, product_id) DO NOTHING`
    )
    .bind(userId, productId)
    .run();
}

async function removeFromWishlistByProduct(userId: number, productId: number): Promise<void> {
  const db = await getDb();
  await db.prepare('DELETE FROM wishlists WHERE user_id = ? AND product_id = ?').bind(userId, productId).run();
}

async function removeWishlistItems(userId: number, ids: number[]): Promise<void> {
  if (ids.length === 0) return;
  const db = await getDb();
  const placeholders = ids.map(() => '?').join(', ');
  await db
    .prepare(`DELETE FROM wishlists WHERE user_id = ? AND id IN (${placeholders})`)
    .bind(userId, ...ids)
    .run();
}

export {
  addToWishlist,
  getWishlistForUser,
  getWishlistedProductIds,
  isProductWishlisted,
  removeFromWishlistByProduct,
  removeWishlistItems,
};

import { getDb } from '@/lib/cloudflare';
import type { GuestCartEntry } from '@/lib/cart/guest-cart';

export type CartItemDetail = {
  id: number;
  productId: number;
  productOptionId: number;
  name: string;
  thumbnailUrl: string;
  color: string;
  size: number;
  unitPrice: number;
  quantity: number;
  stock: number;
};

type CartItemRow = {
  id: number;
  product_option_id: number;
  quantity: number;
  product_id: number;
  name: string;
  thumbnail_url: string;
  price: number;
  discount_price: number | null;
  color: string;
  size: number;
  additional_price: number;
  stock: number;
};

function toCartItemDetail(row: CartItemRow): CartItemDetail {
  const basePrice = row.discount_price ?? row.price;
  return {
    id: row.id,
    productId: row.product_id,
    productOptionId: row.product_option_id,
    name: row.name,
    thumbnailUrl: row.thumbnail_url,
    color: row.color,
    size: row.size,
    unitPrice: basePrice + row.additional_price,
    quantity: row.quantity,
    stock: row.stock,
  };
}

const CART_ITEM_SELECT = `
  SELECT
    c.id, c.product_option_id, c.quantity,
    p.id AS product_id, p.name, p.thumbnail_url, p.price, p.discount_price,
    o.color, o.size, o.additional_price, o.stock
  FROM cart_items c
  JOIN product_options o ON o.id = c.product_option_id
  JOIN products p ON p.id = o.product_id
`;

async function getCartItems(userId: number): Promise<CartItemDetail[]> {
  const db = await getDb();
  const { results } = await db
    .prepare(`${CART_ITEM_SELECT} WHERE c.user_id = ? ORDER BY c.id DESC`)
    .bind(userId)
    .all<CartItemRow>();
  return results.map(toCartItemDetail);
}

// 체크아웃 화면에서 선택된 장바구니 항목만 다시 조회할 때 쓴다. ids에 본인 소유가 아닌
// cart_item id가 섞여 있어도 user_id 조건으로 걸러진다.
async function getCartItemsByIds(userId: number, ids: number[]): Promise<CartItemDetail[]> {
  if (ids.length === 0) return [];
  const db = await getDb();
  const placeholders = ids.map(() => '?').join(', ');
  const { results } = await db
    .prepare(`${CART_ITEM_SELECT} WHERE c.user_id = ? AND c.id IN (${placeholders})`)
    .bind(userId, ...ids)
    .all<CartItemRow>();
  return results.map(toCartItemDetail);
}

type GuestCartOptionRow = {
  product_option_id: number;
  product_id: number;
  name: string;
  thumbnail_url: string;
  price: number;
  discount_price: number | null;
  color: string;
  size: number;
  additional_price: number;
  stock: number;
};

// 비회원 장바구니는 cart_items 행이 없어 cart_item id 대신 product_option_id를 식별자로 쓴다.
async function getCartItemsByOptionIds(entries: GuestCartEntry[]): Promise<CartItemDetail[]> {
  if (entries.length === 0) return [];
  const db = await getDb();
  const ids = entries.map((entry) => entry.productOptionId);
  const placeholders = ids.map(() => '?').join(', ');
  const { results } = await db
    .prepare(
      `SELECT
         o.id AS product_option_id,
         p.id AS product_id, p.name, p.thumbnail_url, p.price, p.discount_price,
         o.color, o.size, o.additional_price, o.stock
       FROM product_options o
       JOIN products p ON p.id = o.product_id
       WHERE o.id IN (${placeholders})`
    )
    .bind(...ids)
    .all<GuestCartOptionRow>();

  const quantityByOptionId = new Map(entries.map((entry) => [entry.productOptionId, entry.quantity]));
  return results.map((row) => {
    const basePrice = row.discount_price ?? row.price;
    return {
      id: row.product_option_id,
      productId: row.product_id,
      productOptionId: row.product_option_id,
      name: row.name,
      thumbnailUrl: row.thumbnail_url,
      color: row.color,
      size: row.size,
      unitPrice: basePrice + row.additional_price,
      quantity: quantityByOptionId.get(row.product_option_id) ?? 1,
      stock: row.stock,
    };
  });
}

async function mergeGuestCartItems(userId: number, entries: GuestCartEntry[]): Promise<void> {
  for (const entry of entries) {
    await addToCart(userId, entry.productOptionId, entry.quantity);
  }
}

async function addToCart(userId: number, productOptionId: number, quantity: number): Promise<void> {
  const db = await getDb();
  await db
    .prepare(
      `INSERT INTO cart_items (user_id, product_option_id, quantity)
       VALUES (?, ?, ?)
       ON CONFLICT (user_id, product_option_id) DO UPDATE SET quantity = quantity + excluded.quantity`
    )
    .bind(userId, productOptionId, quantity)
    .run();
}

async function updateCartItemQuantity(userId: number, cartItemId: number, quantity: number): Promise<void> {
  const db = await getDb();
  await db
    .prepare('UPDATE cart_items SET quantity = ? WHERE id = ? AND user_id = ?')
    .bind(quantity, cartItemId, userId)
    .run();
}

async function removeCartItem(userId: number, cartItemId: number): Promise<void> {
  const db = await getDb();
  await db.prepare('DELETE FROM cart_items WHERE id = ? AND user_id = ?').bind(cartItemId, userId).run();
}

async function removeCartItems(userId: number, ids: number[]): Promise<void> {
  if (ids.length === 0) return;
  const db = await getDb();
  const placeholders = ids.map(() => '?').join(', ');
  await db
    .prepare(`DELETE FROM cart_items WHERE user_id = ? AND id IN (${placeholders})`)
    .bind(userId, ...ids)
    .run();
}

export {
  addToCart,
  getCartItems,
  getCartItemsByIds,
  getCartItemsByOptionIds,
  mergeGuestCartItems,
  removeCartItem,
  removeCartItems,
  updateCartItemQuantity,
};

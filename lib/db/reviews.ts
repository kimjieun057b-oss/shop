import { getDb } from '@/lib/cloudflare';

import type { AdminReviewListItem, ReviewStatus } from '@/app/(admin)/operate-admin/reviews/_components/types';

export type { ReviewStatus };

type ReviewDbRow = {
  id: number;
  product_id: number;
  user_id: number;
  order_item_id: number;
  rating: number;
  content: string;
  images_json: string;
  status: ReviewStatus;
  admin_reply: string | null;
  replied_at: string | null;
  created_at: string;
  updated_at: string;
};

// "2026-12-18 07:34:10" -> "2026-12-18"
function formatDate(value: string): string {
  return value.slice(0, 10);
}

function parseImages(json: string): string[] {
  try {
    const parsed = JSON.parse(json);
    return Array.isArray(parsed) ? parsed.filter((value): value is string => typeof value === 'string') : [];
  } catch {
    return [];
  }
}

// "홍길동" -> "홍*동", "김철" -> "김*". 2자 이하 이름은 마지막 글자만 가린다.
function maskName(name: string): string {
  if (name.length <= 1) return name;
  if (name.length === 2) return `${name[0]}*`;
  return `${name[0]}${'*'.repeat(name.length - 2)}${name[name.length - 1]}`;
}

// 상품의 rating_avg/review_count 캐시를 '노출' 상태 리뷰 기준으로 다시 계산한다.
// 리뷰가 등록되거나 노출 상태가 바뀔 때마다 호출한다.
async function recalcProductRating(db: D1Database, productId: number): Promise<void> {
  await db
    .prepare(
      `UPDATE products
       SET rating_avg = COALESCE((SELECT ROUND(AVG(rating), 1) FROM reviews WHERE product_id = ? AND status = '노출'), 0),
           review_count = (SELECT COUNT(*) FROM reviews WHERE product_id = ? AND status = '노출')
       WHERE id = ?`
    )
    .bind(productId, productId, productId)
    .run();
}

export type ReviewableOrderItem = {
  orderItemId: number;
  orderId: number;
  productId: number;
  productName: string;
  optionLabel: string;
};

// 마이페이지 "리뷰 작성 가능한 상품" 목록용. 본인 주문 중 배송완료 + 아직 리뷰를 쓰지 않은
// 주문 상품만 반환한다(구매 인증 리뷰 정책).
async function getReviewableOrderItems(userId: number): Promise<ReviewableOrderItem[]> {
  const db = await getDb();
  const { results } = await db
    .prepare(
      `SELECT oi.id, oi.order_id, oi.product_id, oi.product_name, oi.option_label
       FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
       LEFT JOIN reviews r ON r.order_item_id = oi.id
       WHERE o.user_id = ? AND o.status = '배송완료' AND r.id IS NULL
       ORDER BY oi.id DESC`
    )
    .bind(userId)
    .all<{ id: number; order_id: number; product_id: number; product_name: string; option_label: string }>();

  return results.map((row) => ({
    orderItemId: row.id,
    orderId: row.order_id,
    productId: row.product_id,
    productName: row.product_name,
    optionLabel: row.option_label,
  }));
}

export type ReviewableOrderItemOption = {
  orderItemId: number;
  optionLabel: string;
  orderedAt: string;
};

// 상품상세 페이지의 리뷰 작성 폼용. 특정 상품에 대해, 본인이 작성 가능한(배송완료 + 미작성)
// 주문 상품만 좁혀서 반환한다. 같은 상품을 여러 번 주문했다면 여러 건이 반환될 수 있다.
async function getReviewableOrderItemsForProduct(
  userId: number,
  productId: number
): Promise<ReviewableOrderItemOption[]> {
  const db = await getDb();
  const { results } = await db
    .prepare(
      `SELECT oi.id, oi.option_label, o.created_at
       FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
       LEFT JOIN reviews r ON r.order_item_id = oi.id
       WHERE o.user_id = ? AND oi.product_id = ? AND o.status = '배송완료' AND r.id IS NULL
       ORDER BY oi.id DESC`
    )
    .bind(userId, productId)
    .all<{ id: number; option_label: string; created_at: string }>();

  return results.map((row) => ({
    orderItemId: row.id,
    optionLabel: row.option_label,
    orderedAt: formatDate(row.created_at),
  }));
}

export type ProductReviewItem = {
  id: number;
  rating: number;
  content: string;
  images: string[];
  authorName: string;
  adminReply: string | null;
  repliedAt: string | null;
  createdAt: string;
};

// 상품상세 페이지용. '노출' 상태인 리뷰만, 작성자명은 마스킹해서 보여준다.
async function getReviewsForProduct(productId: number): Promise<ProductReviewItem[]> {
  const db = await getDb();
  const { results } = await db
    .prepare(
      `SELECT r.*, u.name AS user_name
       FROM reviews r
       JOIN users u ON u.id = r.user_id
       WHERE r.product_id = ? AND r.status = '노출'
       ORDER BY r.id DESC`
    )
    .bind(productId)
    .all<ReviewDbRow & { user_name: string }>();

  return results.map((row) => ({
    id: row.id,
    rating: row.rating,
    content: row.content,
    images: parseImages(row.images_json),
    authorName: maskName(row.user_name),
    adminReply: row.admin_reply,
    repliedAt: row.replied_at ? formatDate(row.replied_at) : null,
    createdAt: formatDate(row.created_at),
  }));
}

export type UserReviewItem = {
  id: number;
  productId: number;
  productName: string;
  thumbnailUrl: string;
  rating: number;
  content: string;
  images: string[];
  status: ReviewStatus;
  adminReply: string | null;
  repliedAt: string | null;
  createdAt: string;
};

// 마이페이지 "내가 쓴 리뷰" 목록용. 숨김 처리된 본인 리뷰도 함께 보여준다.
async function getReviewsForUser(userId: number): Promise<UserReviewItem[]> {
  const db = await getDb();
  const { results } = await db
    .prepare(
      `SELECT r.*, p.name AS product_name, p.thumbnail_url AS thumbnail_url
       FROM reviews r
       JOIN products p ON p.id = r.product_id
       WHERE r.user_id = ?
       ORDER BY r.id DESC`
    )
    .bind(userId)
    .all<ReviewDbRow & { product_name: string; thumbnail_url: string }>();

  return results.map((row) => ({
    id: row.id,
    productId: row.product_id,
    productName: row.product_name,
    thumbnailUrl: row.thumbnail_url,
    rating: row.rating,
    content: row.content,
    images: parseImages(row.images_json),
    status: row.status,
    adminReply: row.admin_reply,
    repliedAt: row.replied_at ? formatDate(row.replied_at) : null,
    createdAt: formatDate(row.created_at),
  }));
}

// 관리자 리뷰관리 목록용. 노출/숨김 상관없이 전부 보여준다.
async function getReviewsForAdmin(): Promise<AdminReviewListItem[]> {
  const db = await getDb();
  const { results } = await db
    .prepare(
      `SELECT r.*, p.name AS product_name, p.thumbnail_url AS product_thumbnail_url,
              u.name AS user_name, u.email AS user_email
       FROM reviews r
       JOIN products p ON p.id = r.product_id
       JOIN users u ON u.id = r.user_id
       ORDER BY r.id DESC`
    )
    .all<
      ReviewDbRow & {
        product_name: string;
        product_thumbnail_url: string;
        user_name: string;
        user_email: string;
      }
    >();

  return results.map((row) => ({
    id: row.id,
    productId: row.product_id,
    productName: row.product_name,
    productThumbnailUrl: row.product_thumbnail_url,
    memberName: row.user_name,
    memberEmail: row.user_email,
    rating: row.rating,
    content: row.content,
    images: parseImages(row.images_json),
    status: row.status,
    adminReply: row.admin_reply,
    repliedAt: row.replied_at ? formatDate(row.replied_at) : null,
    createdAt: formatDate(row.created_at),
  }));
}

export type BoardReviewItem = {
  id: number;
  productId: number;
  productName: string;
  productThumbnailUrl: string;
  rating: number;
  excerpt: string;
  authorName: string;
  createdAt: string;
  photoUrl: string | null;
};

export type ReviewBoardSort = 'latest' | 'rating_desc' | 'rating_asc';

// 사이트 전체 리뷰 게시판(/reviews) 목록용. '노출' 상태인 리뷰만, 상품/작성자 정보와 함께 보여준다.
async function getReviewsForBoard(options: {
  q?: string;
  sort?: ReviewBoardSort;
  page?: number;
  pageSize?: number;
}): Promise<{ items: BoardReviewItem[]; total: number }> {
  const db = await getDb();
  const page = options.page && options.page > 0 ? options.page : 1;
  const pageSize = options.pageSize && options.pageSize > 0 ? options.pageSize : 10;

  const conditions = [`r.status = '노출'`];
  const params: (string | number)[] = [];
  if (options.q) {
    conditions.push('(p.name LIKE ? OR r.content LIKE ?)');
    const keyword = `%${options.q}%`;
    params.push(keyword, keyword);
  }
  const whereClause = conditions.join(' AND ');
  const orderClause =
    options.sort === 'rating_desc'
      ? 'r.rating DESC, r.id DESC'
      : options.sort === 'rating_asc'
        ? 'r.rating ASC, r.id DESC'
        : 'r.id DESC';

  const totalRow = await db
    .prepare(
      `SELECT COUNT(*) AS count FROM reviews r JOIN products p ON p.id = r.product_id WHERE ${whereClause}`
    )
    .bind(...params)
    .first<{ count: number }>();
  const total = totalRow?.count ?? 0;

  const { results } = await db
    .prepare(
      `SELECT r.*, p.name AS product_name, p.thumbnail_url AS product_thumbnail_url, u.name AS user_name
       FROM reviews r
       JOIN products p ON p.id = r.product_id
       JOIN users u ON u.id = r.user_id
       WHERE ${whereClause}
       ORDER BY ${orderClause}
       LIMIT ? OFFSET ?`
    )
    .bind(...params, pageSize, (page - 1) * pageSize)
    .all<ReviewDbRow & { product_name: string; product_thumbnail_url: string; user_name: string }>();

  return {
    total,
    items: results.map((row) => ({
      id: row.id,
      productId: row.product_id,
      productName: row.product_name,
      productThumbnailUrl: row.product_thumbnail_url,
      rating: row.rating,
      excerpt: row.content,
      authorName: maskName(row.user_name),
      createdAt: formatDate(row.created_at),
      photoUrl: parseImages(row.images_json)[0] ?? null,
    })),
  };
}

export type BoardReviewDetail = {
  id: number;
  productId: number;
  productName: string;
  productThumbnailUrl: string;
  productPrice: number;
  rating: number;
  content: string;
  images: string[];
  authorName: string;
  createdAt: string;
  adminReply: string | null;
  repliedAt: string | null;
  prevId: number | null;
  prevExcerpt: string | null;
  nextId: number | null;
  nextExcerpt: string | null;
};

// 리뷰 게시판 상세(/reviews/[id])용. '노출' 상태가 아니면(숨김/본인 것이 아니어도) null을 반환한다.
async function getReviewForBoard(id: number): Promise<BoardReviewDetail | null> {
  const db = await getDb();
  const row = await db
    .prepare(
      `SELECT r.*, p.name AS product_name, p.thumbnail_url AS product_thumbnail_url,
              p.price AS product_price, p.discount_price AS product_discount_price, u.name AS user_name
       FROM reviews r
       JOIN products p ON p.id = r.product_id
       JOIN users u ON u.id = r.user_id
       WHERE r.id = ? AND r.status = '노출'`
    )
    .bind(id)
    .first<
      ReviewDbRow & {
        product_name: string;
        product_thumbnail_url: string;
        product_price: number;
        product_discount_price: number | null;
        user_name: string;
      }
    >();
  if (!row) return null;

  const [prev, next] = await Promise.all([
    db
      .prepare(`SELECT id, content FROM reviews WHERE status = '노출' AND id < ? ORDER BY id DESC LIMIT 1`)
      .bind(id)
      .first<{ id: number; content: string }>(),
    db
      .prepare(`SELECT id, content FROM reviews WHERE status = '노출' AND id > ? ORDER BY id ASC LIMIT 1`)
      .bind(id)
      .first<{ id: number; content: string }>(),
  ]);

  return {
    id: row.id,
    productId: row.product_id,
    productName: row.product_name,
    productThumbnailUrl: row.product_thumbnail_url,
    productPrice: row.product_discount_price ?? row.product_price,
    rating: row.rating,
    content: row.content,
    images: parseImages(row.images_json),
    authorName: maskName(row.user_name),
    createdAt: formatDate(row.created_at),
    adminReply: row.admin_reply,
    repliedAt: row.replied_at ? formatDate(row.replied_at) : null,
    prevId: prev?.id ?? null,
    prevExcerpt: prev?.content ?? null,
    nextId: next?.id ?? null,
    nextExcerpt: next?.content ?? null,
  };
}

type CreateReviewInput = {
  userId: number;
  orderItemId: number;
  rating: number;
  content: string;
  images?: string[];
};

// 본인이 실제로 주문했고 배송완료된 상품에만, 주문 상품 1건당 1개의 리뷰만 작성할 수 있다.
async function createReview(input: CreateReviewInput): Promise<number> {
  if (!Number.isInteger(input.rating) || input.rating < 1 || input.rating > 5) {
    throw new Error('평점은 1~5 사이여야 합니다.');
  }
  const content = input.content.trim();
  if (!content) {
    throw new Error('리뷰 내용을 입력해 주세요.');
  }

  const db = await getDb();

  const eligible = await db
    .prepare(
      `SELECT oi.product_id
       FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
       WHERE oi.id = ? AND o.user_id = ? AND o.status = '배송완료'`
    )
    .bind(input.orderItemId, input.userId)
    .first<{ product_id: number }>();
  if (!eligible) {
    throw new Error('배송완료된 본인 주문 상품에만 리뷰를 작성할 수 있습니다.');
  }

  const existing = await db
    .prepare('SELECT id FROM reviews WHERE order_item_id = ?')
    .bind(input.orderItemId)
    .first<{ id: number }>();
  if (existing) {
    throw new Error('이미 리뷰를 작성한 주문 상품입니다.');
  }

  const row = await db
    .prepare(
      `INSERT INTO reviews (product_id, user_id, order_item_id, rating, content, images_json)
       VALUES (?, ?, ?, ?, ?, ?)
       RETURNING id`
    )
    .bind(
      eligible.product_id,
      input.userId,
      input.orderItemId,
      input.rating,
      content,
      JSON.stringify(input.images ?? [])
    )
    .first<{ id: number }>();

  await recalcProductRating(db, eligible.product_id);
  return row!.id;
}

// 관리자가 신고/부적절한 리뷰를 숨기거나 다시 노출한다. 데이터 자체는 삭제하지 않는다.
async function updateReviewStatus(id: number, status: ReviewStatus): Promise<void> {
  const db = await getDb();
  const row = await db
    .prepare(
      `UPDATE reviews SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? RETURNING product_id`
    )
    .bind(status, id)
    .first<{ product_id: number }>();
  if (!row) {
    throw new Error('존재하지 않는 리뷰입니다.');
  }

  await recalcProductRating(db, row.product_id);
}

// 답변을 처음 등록할 때만 replied_at을 현재 시각으로 고정하고, 이후 답변을 수정해도 유지한다.
async function replyToReview(id: number, reply: string): Promise<void> {
  const db = await getDb();
  await db
    .prepare(
      `UPDATE reviews
       SET admin_reply = ?,
           replied_at = COALESCE(replied_at, CURRENT_TIMESTAMP),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`
    )
    .bind(reply.trim(), id)
    .run();
}

export {
  createReview,
  getReviewableOrderItems,
  getReviewableOrderItemsForProduct,
  getReviewForBoard,
  getReviewsForAdmin,
  getReviewsForBoard,
  getReviewsForProduct,
  getReviewsForUser,
  replyToReview,
  updateReviewStatus,
};

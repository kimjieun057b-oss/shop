import { getDb } from '@/lib/cloudflare';

import type {
  ProductFormValues,
  ProductGender,
  ProductListItem,
  ProductStatus,
} from '@/app/(admin)/operate-admin/products/_components/types';

// INDUSTRY-SPECIFIC: 색상/사이즈 2축 옵션 구조. 모든 상품에서 option_name이 "색상/사이즈"로
// 고정이라 테이블에 따로 저장하지 않고 상수로 붙인다.
const OPTION_NAME = '색상/사이즈';

type ProductRow = {
  id: number;
  sku: string;
  name: string;
  brand: string;
  gender: ProductGender;
  category_id: number;
  category_name: string;
  description: string;
  material: string;
  price: number;
  discount_price: number | null;
  discount_rate: number;
  status: ProductStatus;
  is_new: number;
  is_best: number;
  thumbnail_url: string;
  images_json: string;
  rating_avg: number;
  review_count: number;
  created_at: string;
  updated_at: string;
};

type ProductListRow = ProductRow & { stock: number; option_count: number };

type ProductOptionRow = {
  id: number;
  color: string;
  size: number;
  stock: number;
  additional_price: number;
};

export type ProductOptionItem = {
  id: string;
  color: string;
  size: number;
  stock: number;
  additionalPrice: number;
};

export type ProductDetail = {
  id: number;
  sku: string;
  name: string;
  brand: string;
  gender: ProductGender;
  categoryId: number;
  categoryName: string;
  description: string;
  material: string;
  price: number;
  discountPrice: number | null;
  discountRate: number;
  status: ProductStatus;
  isNew: boolean;
  isBest: boolean;
  thumbnailUrl: string;
  images: string[];
  ratingAvg: number;
  reviewCount: number;
  createdAt: string;
  options: ProductOptionItem[];
};

function toProductListItem(row: ProductListRow): ProductListItem {
  return {
    id: row.id,
    sku: row.sku,
    name: row.name,
    brand: row.brand,
    gender: row.gender,
    categoryId: row.category_id,
    categoryName: row.category_name,
    price: row.price,
    discountPrice: row.discount_price,
    discountRate: row.discount_rate,
    status: row.status,
    isNew: row.is_new === 1,
    isBest: row.is_best === 1,
    thumbnailUrl: row.thumbnail_url,
    createdAt: row.created_at,
    stock: row.stock,
    optionCount: row.option_count,
  };
}

function toProductOptionItem(row: ProductOptionRow): ProductOptionItem {
  return {
    id: String(row.id),
    color: row.color,
    size: row.size,
    stock: row.stock,
    additionalPrice: row.additional_price,
  };
}

const PRODUCT_LIST_SELECT = `
  SELECT
    p.*,
    c.name AS category_name,
    COALESCE(SUM(o.stock), 0) AS stock,
    COUNT(o.id) AS option_count
  FROM products p
  JOIN categories c ON c.id = p.category_id
  LEFT JOIN product_options o ON o.product_id = p.id
  GROUP BY p.id
`;

async function getProducts(): Promise<ProductListItem[]> {
  const db = await getDb();
  const { results } = await db
    .prepare(`${PRODUCT_LIST_SELECT} ORDER BY p.id ASC`)
    .all<ProductListRow>();
  return results.map(toProductListItem);
}

export type DashboardRecentProduct = {
  id: number;
  thumbnailUrl: string;
  name: string;
  amount: string;
  stock: number;
  status: ProductStatus;
  registeredAt: string;
};

// 대시보드 "최근 등록 상품" 패널용. 최근 등록된 상품 limit개만 가볍게 조회한다.
async function getRecentProductsForDashboard(limit = 3): Promise<DashboardRecentProduct[]> {
  const db = await getDb();
  const { results } = await db
    .prepare(`${PRODUCT_LIST_SELECT} ORDER BY p.created_at DESC, p.id DESC LIMIT ?`)
    .bind(limit)
    .all<ProductListRow>();

  return results.map((row) => ({
    id: row.id,
    thumbnailUrl: row.thumbnail_url,
    name: row.name,
    amount: `₩${(row.discount_price ?? row.price).toLocaleString('ko-KR')}`,
    stock: row.stock,
    status: row.status,
    registeredAt: row.created_at.slice(0, 10).replaceAll('-', '.'),
  }));
}

async function getProductOptions(productId: number): Promise<ProductOptionItem[]> {
  const db = await getDb();
  const { results } = await db
    .prepare('SELECT id, color, size, stock, additional_price FROM product_options WHERE product_id = ? ORDER BY id ASC')
    .bind(productId)
    .all<ProductOptionRow>();
  return results.map(toProductOptionItem);
}

async function getProductById(id: number): Promise<ProductDetail | null> {
  const db = await getDb();
  const row = await db
    .prepare('SELECT p.*, c.name AS category_name FROM products p JOIN categories c ON c.id = p.category_id WHERE p.id = ?')
    .bind(id)
    .first<ProductRow>();
  if (!row) return null;

  const options = await getProductOptions(id);

  return {
    id: row.id,
    sku: row.sku,
    name: row.name,
    brand: row.brand,
    gender: row.gender,
    categoryId: row.category_id,
    categoryName: row.category_name,
    description: row.description,
    material: row.material,
    price: row.price,
    discountPrice: row.discount_price,
    discountRate: row.discount_rate,
    status: row.status,
    isNew: row.is_new === 1,
    isBest: row.is_best === 1,
    thumbnailUrl: row.thumbnail_url,
    images: JSON.parse(row.images_json) as string[],
    ratingAvg: row.rating_avg,
    reviewCount: row.review_count,
    createdAt: row.created_at,
    options,
  };
}

// 쇼핑몰 상세 페이지용. 진열 상태가 아닌 상품은 노출하지 않는다.
async function getVisibleProductById(id: number): Promise<ProductDetail | null> {
  const product = await getProductById(id);
  if (!product || product.status !== '진열') return null;
  return product;
}

export type ProductOptionSummary = {
  productOptionId: number;
  productId: number;
  name: string;
  thumbnailUrl: string;
  color: string;
  size: number;
  unitPrice: number;
  stock: number;
};

// "바로 구매" 체크아웃 화면에서 장바구니를 거치지 않고 옵션 1개만 조회할 때 쓴다.
async function getProductOptionSummary(productOptionId: number): Promise<ProductOptionSummary | null> {
  const db = await getDb();
  const row = await db
    .prepare(
      `SELECT o.id, o.product_id, o.color, o.size, o.stock, o.additional_price,
              p.name, p.thumbnail_url, p.price, p.discount_price, p.status
       FROM product_options o
       JOIN products p ON p.id = o.product_id
       WHERE o.id = ?`
    )
    .bind(productOptionId)
    .first<{
      id: number;
      product_id: number;
      color: string;
      size: number;
      stock: number;
      additional_price: number;
      name: string;
      thumbnail_url: string;
      price: number;
      discount_price: number | null;
      status: ProductStatus;
    }>();

  if (!row || row.status !== '진열') return null;

  return {
    productOptionId: row.id,
    productId: row.product_id,
    name: row.name,
    thumbnailUrl: row.thumbnail_url,
    color: row.color,
    size: row.size,
    unitPrice: (row.discount_price ?? row.price) + row.additional_price,
    stock: row.stock,
  };
}

// 쇼핑몰 고객 화면(홈/상품목록)용. 진열 상태 상품만 노출한다.
async function getVisibleProducts(options: {
  filter?: 'new' | 'best';
  limit?: number;
}): Promise<ProductListItem[]> {
  const db = await getDb();
  const filterClause =
    options.filter === 'new' ? 'AND p.is_new = 1' : options.filter === 'best' ? 'AND p.is_best = 1' : '';

  const { results } = await db
    .prepare(
      `SELECT p.*, c.name AS category_name, COALESCE(SUM(o.stock), 0) AS stock, COUNT(o.id) AS option_count
       FROM products p
       JOIN categories c ON c.id = p.category_id
       LEFT JOIN product_options o ON o.product_id = p.id
       WHERE p.status = '진열' ${filterClause}
       GROUP BY p.id
       ORDER BY p.created_at DESC, p.id DESC
       LIMIT ?`
    )
    .bind(options.limit ?? -1)
    .all<ProductListRow>();
  return results.map(toProductListItem);
}

export type ProductSort = 'latest' | 'price_asc' | 'price_desc';

// 쇼핑몰 상품목록 페이지용. 카테고리/검색어/정렬/페이지네이션을 모두 지원한다.
async function getVisibleProductsPaged(options: {
  categoryId?: number;
  filter?: 'new' | 'best';
  q?: string;
  sort?: ProductSort;
  page?: number;
  pageSize?: number;
}): Promise<{ items: ProductListItem[]; total: number }> {
  const db = await getDb();
  const page = options.page && options.page > 0 ? options.page : 1;
  const pageSize = options.pageSize && options.pageSize > 0 ? options.pageSize : 20;

  const conditions = [`p.status = '진열'`];
  const params: (string | number)[] = [];

  if (options.categoryId) {
    conditions.push('p.category_id = ?');
    params.push(options.categoryId);
  }
  if (options.filter === 'new') conditions.push('p.is_new = 1');
  if (options.filter === 'best') conditions.push('p.is_best = 1');
  if (options.q) {
    conditions.push('(p.name LIKE ? OR p.brand LIKE ?)');
    const keyword = `%${options.q}%`;
    params.push(keyword, keyword);
  }

  const whereClause = conditions.join(' AND ');
  const orderClause =
    options.sort === 'price_asc'
      ? 'ORDER BY COALESCE(p.discount_price, p.price) ASC'
      : options.sort === 'price_desc'
        ? 'ORDER BY COALESCE(p.discount_price, p.price) DESC'
        : 'ORDER BY p.created_at DESC, p.id DESC';

  const [{ results }, totalRow] = await Promise.all([
    db
      .prepare(
        `SELECT p.*, c.name AS category_name, COALESCE(SUM(o.stock), 0) AS stock, COUNT(o.id) AS option_count
         FROM products p
         JOIN categories c ON c.id = p.category_id
         LEFT JOIN product_options o ON o.product_id = p.id
         WHERE ${whereClause}
         GROUP BY p.id
         ${orderClause}
         LIMIT ? OFFSET ?`
      )
      .bind(...params, pageSize, (page - 1) * pageSize)
      .all<ProductListRow>(),
    db
      .prepare(`SELECT COUNT(*) AS count FROM products p WHERE ${whereClause}`)
      .bind(...params)
      .first<{ count: number }>(),
  ]);

  return { items: results.map(toProductListItem), total: totalRow?.count ?? 0 };
}

async function getVisibleProductsForSitemap(): Promise<{ id: number; createdAt: string }[]> {
  const db = await getDb();
  const { results } = await db
    .prepare(`SELECT id, created_at FROM products WHERE status = '진열'`)
    .all<{ id: number; created_at: string }>();
  return results.map((row) => ({ id: row.id, createdAt: row.created_at }));
}

async function insertOptions(productId: number, options: ProductFormValues['options']): Promise<void> {
  const db = await getDb();
  const rows = options.filter((option) => option.color.trim() && option.size.trim());
  if (rows.length === 0) return;

  const placeholders = rows.map(() => '(?, ?, ?, ?, ?)').join(', ');
  const values = rows.flatMap((option) => [
    productId,
    option.color.trim(),
    Number(option.size) || 0,
    Number(option.stock) || 0,
    Number(option.additionalPrice) || 0,
  ]);

  await db
    .prepare(`INSERT INTO product_options (product_id, color, size, stock, additional_price) VALUES ${placeholders}`)
    .bind(...values)
    .run();
}

async function createProduct(values: ProductFormValues, thumbnailUrl: string): Promise<number> {
  const db = await getDb();
  const inserted = await db
    .prepare(
      `INSERT INTO products (sku, name, brand, gender, category_id, description, material, price, discount_price, discount_rate, status, is_new, is_best, thumbnail_url, images_json)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       RETURNING id`
    )
    .bind(
      values.sku.trim(),
      values.name.trim(),
      values.brand.trim(),
      values.gender || 'unisex',
      values.categoryId || 0,
      values.description.trim(),
      values.material.trim(),
      Number(values.price) || 0,
      values.discountPrice.trim() ? Number(values.discountPrice) : null,
      Number(values.discountRate) || 0,
      values.status,
      values.isNew ? 1 : 0,
      values.isBest ? 1 : 0,
      thumbnailUrl,
      JSON.stringify(thumbnailUrl ? [thumbnailUrl] : [])
    )
    .first<{ id: number }>();

  const productId = inserted!.id;
  await insertOptions(productId, values.options);
  return productId;
}

// images_json은 등록 당시 값을 그대로 둔다. 관리자 폼에는 썸네일 1장만 올리는 UI만 있어
// 여기서 덮어쓰면 상세 페이지의 추가 이미지가 사라지기 때문이다.
// thumbnailUrl이 빈 문자열이면(새 이미지를 올리지 않았으면) 기존 값을 그대로 둔다.
async function updateProduct(id: number, values: ProductFormValues, thumbnailUrl: string): Promise<void> {
  const db = await getDb();
  await db
    .prepare(
      `UPDATE products
       SET sku = ?, name = ?, brand = ?, gender = ?, category_id = ?, description = ?, material = ?,
           price = ?, discount_price = ?, discount_rate = ?, status = ?, is_new = ?, is_best = ?,
           thumbnail_url = COALESCE(NULLIF(?, ''), thumbnail_url), updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`
    )
    .bind(
      values.sku.trim(),
      values.name.trim(),
      values.brand.trim(),
      values.gender || 'unisex',
      values.categoryId || 0,
      values.description.trim(),
      values.material.trim(),
      Number(values.price) || 0,
      values.discountPrice.trim() ? Number(values.discountPrice) : null,
      Number(values.discountRate) || 0,
      values.status,
      values.isNew ? 1 : 0,
      values.isBest ? 1 : 0,
      thumbnailUrl,
      id
    )
    .run();

  await db.prepare('DELETE FROM product_options WHERE product_id = ?').bind(id).run();
  await insertOptions(id, values.options);
}

export {
  OPTION_NAME,
  createProduct,
  getProductById,
  getProductOptionSummary,
  getProductOptions,
  getProducts,
  getRecentProductsForDashboard,
  getVisibleProductById,
  getVisibleProducts,
  getVisibleProductsForSitemap,
  getVisibleProductsPaged,
  updateProduct,
};

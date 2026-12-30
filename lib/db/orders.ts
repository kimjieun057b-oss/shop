import { getDb } from '@/lib/cloudflare';
import { validateAndPriceCoupon, markUserCouponUsed } from '@/lib/db/coupons';
import { consumeMileageForOrder, earnMileageForOrder, validateMileageUsage } from '@/lib/db/mileage';
import { getStoreSettings } from '@/lib/db/settings';
import { calcMileageEarn } from '@/lib/mileage';

import type { OrderItem, OrderRow, OrderStatus } from '@/app/(admin)/operate-admin/orders/_components/types';
import type { ShippingRow, ShipStatus } from '@/app/(admin)/operate-admin/shipping/_components/types';

type OrderDbRow = {
  id: number;
  user_id: number;
  status: OrderStatus;
  payment_method: string;
  total_amount: number;
  discount_amount: number;
  user_coupon_id: number | null;
  mileage_used: number;
  mileage_earned: number;
  recipient_name: string;
  recipient_phone: string;
  recipient_address: string;
  carrier: string;
  tracking_number: string;
  created_at: string;
  updated_at: string;
};

type OrderItemDbRow = {
  id: number;
  order_id: number;
  product_id: number;
  product_name: string;
  option_label: string;
  quantity: number;
  price: number;
  thumbnail_url: string | null;
};

export type OrderDetail = {
  id: number;
  orderNo: string;
  status: OrderStatus;
  paymentMethod: string;
  totalAmount: number;
  discountAmount: number;
  mileageUsed: number;
  mileageEarned: number;
  recipientName: string;
  recipientPhone: string;
  recipientAddress: string;
  createdAt: string;
  items: OrderItem[];
};

// id/created_at으로부터 "20261218-00005" 형태의 표시용 주문번호를 계산한다. 별도 컬럼으로
// 저장하지 않는다.
function formatOrderNo(id: number, createdAt: string): string {
  const datePart = createdAt.slice(0, 10).replaceAll('-', '');
  return `${datePart}-${String(id).padStart(5, '0')}`;
}

// "2026-12-18 07:34:10" -> "2026.12.18 07:34"
function formatOrderDate(createdAt: string): string {
  const [datePart, timePart = ''] = createdAt.split(' ');
  return `${datePart.replaceAll('-', '.')} ${timePart.slice(0, 5)}`;
}

function toOrderItem(row: OrderItemDbRow): OrderItem {
  return {
    productId: row.product_id,
    name: row.product_name,
    option: row.option_label,
    quantity: row.quantity,
    price: row.price,
    thumbnailUrl: row.thumbnail_url,
  };
}

// "상품명" 또는 "상품명 외 N건" 형태의 목록용 요약 문구.
function summarizeItemNames(items: OrderItem[]): string {
  return items.length <= 1 ? (items[0]?.name ?? '') : `${items[0].name} 외 ${items.length - 1}건`;
}

function toOrderRow(order: OrderDbRow & { user_name: string; user_phone: string }, itemRows: OrderItemDbRow[]): OrderRow {
  const items = itemRows.map(toOrderItem);
  const product = summarizeItemNames(items);

  return {
    id: order.id,
    no: formatOrderNo(order.id, order.created_at),
    name: order.user_name,
    phone: order.user_phone,
    date: formatOrderDate(order.created_at),
    product,
    amount: `₩${order.total_amount.toLocaleString('ko-KR')}`,
    status: order.status,
    paymentMethod: order.payment_method,
    recipient: {
      name: order.recipient_name,
      phone: order.recipient_phone,
      address: order.recipient_address,
    },
    items,
  };
}

async function getOrdersForAdmin(): Promise<OrderRow[]> {
  const db = await getDb();
  const { results: orders } = await db
    .prepare(
      `SELECT o.*, u.name AS user_name, u.phone AS user_phone
       FROM orders o
       JOIN users u ON u.id = o.user_id
       ORDER BY o.id DESC`
    )
    .all<OrderDbRow & { user_name: string; user_phone: string }>();

  if (orders.length === 0) return [];

  const { results: allItems } = await db
    .prepare(
      `SELECT oi.*, p.thumbnail_url AS thumbnail_url
       FROM order_items oi
       LEFT JOIN products p ON p.id = oi.product_id
       ORDER BY oi.id ASC`
    )
    .all<OrderItemDbRow>();

  const itemsByOrderId = new Map<number, OrderItemDbRow[]>();
  for (const item of allItems) {
    const list = itemsByOrderId.get(item.order_id) ?? [];
    list.push(item);
    itemsByOrderId.set(item.order_id, list);
  }

  return orders.map((order) => toOrderRow(order, itemsByOrderId.get(order.id) ?? []));
}

export type RecentOrderSummary = {
  id: number;
  no: string;
  buyer: string;
  date: string;
  amount: string;
  status: OrderStatus;
};

// 대시보드 "최근 주문" 패널용. 최신 주문 limit개만 가볍게 조회한다(상품 목록 조인 없음).
async function getRecentOrdersForDashboard(limit = 5): Promise<RecentOrderSummary[]> {
  const db = await getDb();
  const { results } = await db
    .prepare(
      `SELECT o.id, o.created_at, o.total_amount, o.status, u.name AS user_name
       FROM orders o
       JOIN users u ON u.id = o.user_id
       ORDER BY o.id DESC
       LIMIT ?`
    )
    .bind(limit)
    .all<{ id: number; created_at: string; total_amount: number; status: OrderStatus; user_name: string }>();

  return results.map((row) => ({
    id: row.id,
    no: formatOrderNo(row.id, row.created_at),
    buyer: row.user_name,
    date: formatOrderDate(row.created_at),
    amount: `₩${row.total_amount.toLocaleString('ko-KR')}`,
    status: row.status,
  }));
}

export type TopSellingProduct = {
  productId: number;
  name: string;
  thumbnailUrl: string | null;
  quantity: number;
  revenue: string;
};

// 대시보드용. 이번달(UTC 기준) 주문 중 취소요청/환불완료를 제외한 매출을 상품별로 합산해
// 매출액(수량×단가) 내림차순으로 limit개만 반환한다.
async function getTopSellingProductsThisMonth(limit = 5): Promise<TopSellingProduct[]> {
  const db = await getDb();
  const { results } = await db
    .prepare(
      `SELECT oi.product_id AS product_id, oi.product_name AS product_name, p.thumbnail_url AS thumbnail_url,
              SUM(oi.quantity) AS total_quantity, SUM(oi.quantity * oi.price) AS total_revenue
       FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
       LEFT JOIN products p ON p.id = oi.product_id
       WHERE o.status NOT IN ('취소요청', '환불완료')
         AND strftime('%Y-%m', o.created_at) = strftime('%Y-%m', 'now')
       GROUP BY oi.product_id, oi.product_name
       ORDER BY total_revenue DESC
       LIMIT ?`
    )
    .bind(limit)
    .all<{
      product_id: number;
      product_name: string;
      thumbnail_url: string | null;
      total_quantity: number;
      total_revenue: number;
    }>();

  return results.map((row) => ({
    productId: row.product_id,
    name: row.product_name,
    thumbnailUrl: row.thumbnail_url,
    quantity: row.total_quantity,
    revenue: `₩${row.total_revenue.toLocaleString('ko-KR')}`,
  }));
}

async function updateOrderStatus(id: number, status: OrderStatus): Promise<void> {
  const db = await getDb();
  await db
    .prepare('UPDATE orders SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
    .bind(status, id)
    .run();
}

function toShippingRow(order: OrderDbRow & { user_name: string }, itemRows: OrderItemDbRow[]): ShippingRow {
  const items = itemRows.map(toOrderItem);

  return {
    id: order.id,
    no: formatOrderNo(order.id, order.created_at),
    name: order.user_name,
    date: formatOrderDate(order.created_at),
    carrier: order.carrier,
    tracking: order.tracking_number,
    status: order.status as ShipStatus,
    product: summarizeItemNames(items),
  };
}

// 배송관리 화면용. 결제완료/취소요청/환불완료 등 배송 단계 이전·이후 주문은 제외한다.
async function getShippingOrders(): Promise<ShippingRow[]> {
  const db = await getDb();
  const { results: orders } = await db
    .prepare(
      `SELECT o.*, u.name AS user_name
       FROM orders o
       JOIN users u ON u.id = o.user_id
       WHERE o.status IN ('배송준비', '배송중', '배송완료')
       ORDER BY o.id DESC`
    )
    .all<OrderDbRow & { user_name: string }>();

  if (orders.length === 0) return [];

  const { results: allItems } = await db
    .prepare(
      `SELECT oi.*, p.thumbnail_url AS thumbnail_url
       FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
       LEFT JOIN products p ON p.id = oi.product_id
       WHERE o.status IN ('배송준비', '배송중', '배송완료')
       ORDER BY oi.id ASC`
    )
    .all<OrderItemDbRow>();

  const itemsByOrderId = new Map<number, OrderItemDbRow[]>();
  for (const item of allItems) {
    const list = itemsByOrderId.get(item.order_id) ?? [];
    list.push(item);
    itemsByOrderId.set(item.order_id, list);
  }

  return orders.map((order) => toShippingRow(order, itemsByOrderId.get(order.id) ?? []));
}

// '배송준비' 상태인 주문에 택배사/운송장번호를 입력하고 '배송중'으로 전환한다.
// 이미 처리된(상태가 바뀐) 주문에 중복 적용되지 않도록 WHERE에 상태를 함께 건다.
async function shipOrder(id: number, carrier: string, trackingNumber: string): Promise<void> {
  const db = await getDb();
  const updated = await db
    .prepare(
      `UPDATE orders SET carrier = ?, tracking_number = ?, status = '배송중', updated_at = CURRENT_TIMESTAMP
       WHERE id = ? AND status = '배송준비'
       RETURNING id`
    )
    .bind(carrier, trackingNumber, id)
    .first<{ id: number }>();

  if (!updated) {
    throw new Error('이미 처리되었거나 발송할 수 없는 주문입니다.');
  }
}

// 쇼핑몰 주문완료 화면용. 본인 주문이 아니면(= user_id 불일치) null을 반환한다.
async function getOrderById(userId: number, orderId: number): Promise<OrderDetail | null> {
  const db = await getDb();
  const order = await db
    .prepare('SELECT * FROM orders WHERE id = ? AND user_id = ?')
    .bind(orderId, userId)
    .first<OrderDbRow>();
  if (!order) return null;

  const { results: itemRows } = await db
    .prepare(
      `SELECT oi.*, p.thumbnail_url AS thumbnail_url
       FROM order_items oi
       LEFT JOIN products p ON p.id = oi.product_id
       WHERE oi.order_id = ?
       ORDER BY oi.id ASC`
    )
    .bind(orderId)
    .all<OrderItemDbRow>();

  return {
    id: order.id,
    orderNo: formatOrderNo(order.id, order.created_at),
    status: order.status,
    paymentMethod: order.payment_method,
    totalAmount: order.total_amount,
    discountAmount: order.discount_amount,
    mileageUsed: order.mileage_used,
    mileageEarned: order.mileage_earned,
    recipientName: order.recipient_name,
    recipientPhone: order.recipient_phone,
    recipientAddress: order.recipient_address,
    createdAt: order.created_at,
    items: itemRows.map(toOrderItem),
  };
}

export type UserOrderSummary = {
  id: number;
  orderNo: string;
  status: OrderStatus;
  itemsSummary: string;
  thumbnailUrl: string | null;
  totalAmount: number;
  date: string;
};

// 마이페이지 주문내역 목록용. 배송지 등 상세 정보는 getOrderById에서 개별 조회한다.
async function getOrdersForUser(userId: number): Promise<UserOrderSummary[]> {
  const db = await getDb();
  const { results: orders } = await db
    .prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC')
    .bind(userId)
    .all<OrderDbRow>();

  if (orders.length === 0) return [];

  const { results: allItems } = await db
    .prepare(
      `SELECT oi.*, p.thumbnail_url AS thumbnail_url
       FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
       LEFT JOIN products p ON p.id = oi.product_id
       WHERE o.user_id = ?
       ORDER BY oi.id ASC`
    )
    .bind(userId)
    .all<OrderItemDbRow>();

  const itemsByOrderId = new Map<number, OrderItemDbRow[]>();
  for (const item of allItems) {
    const list = itemsByOrderId.get(item.order_id) ?? [];
    list.push(item);
    itemsByOrderId.set(item.order_id, list);
  }

  return orders.map((order) => {
    const items = (itemsByOrderId.get(order.id) ?? []).map(toOrderItem);
    return {
      id: order.id,
      orderNo: formatOrderNo(order.id, order.created_at),
      status: order.status,
      itemsSummary: summarizeItemNames(items),
      thumbnailUrl: items[0]?.thumbnailUrl ?? null,
      totalAmount: order.total_amount,
      date: formatOrderDate(order.created_at),
    };
  });
}

export type CreateOrderItemInput = { productOptionId: number; quantity: number };

type CreateOrderInput = {
  userId: number;
  recipientName: string;
  recipientPhone: string;
  recipientAddress: string;
  paymentMethod: string;
  items: CreateOrderItemInput[];
  // 체크아웃에서 선택한 쿠폰(user_coupons.id). 없으면 쿠폰 미적용.
  userCouponId?: number;
  // 체크아웃에서 사용할 적립금. 없으면 0원.
  mileageToUse?: number;
};

type ProductOptionForOrderRow = {
  id: number;
  product_id: number;
  color: string;
  size: number;
  stock: number;
  additional_price: number;
  name: string;
  price: number;
  discount_price: number | null;
  status: string;
};

type PricedOrderLineItem = {
  productId: number;
  productName: string;
  optionLabel: string;
  quantity: number;
  price: number;
};

// 가격·재고는 클라이언트가 보낸 값을 신뢰하지 않고 여기서 DB를 다시 조회해 계산한다.
// (productOptionId, quantity)만 입력으로 받는 이유. 결제 전 금액 확정과 주문 생성 양쪽에서 쓴다.
async function priceOrderItems(
  db: D1Database,
  items: CreateOrderItemInput[]
): Promise<{ lineItems: PricedOrderLineItem[]; subtotal: number }> {
  const lineItems: PricedOrderLineItem[] = [];
  let subtotal = 0;

  for (const item of items) {
    const row = await db
      .prepare(
        `SELECT o.id, o.product_id, o.color, o.size, o.stock, o.additional_price,
                p.name, p.price, p.discount_price, p.status
         FROM product_options o
         JOIN products p ON p.id = o.product_id
         WHERE o.id = ?`
      )
      .bind(item.productOptionId)
      .first<ProductOptionForOrderRow>();

    if (!row || row.status !== '진열') {
      throw new Error('구매할 수 없는 상품이 포함되어 있습니다.');
    }
    if (row.stock < item.quantity) {
      throw new Error(`'${row.name}' (${row.color}/${row.size}) 재고가 부족합니다.`);
    }

    const unitPrice = (row.discount_price ?? row.price) + row.additional_price;
    subtotal += unitPrice * item.quantity;
    lineItems.push({
      productId: row.product_id,
      productName: row.name,
      optionLabel: `${row.color} / ${row.size}`,
      quantity: item.quantity,
      price: unitPrice,
    });
  }

  return { lineItems, subtotal };
}

// 결제창을 띄우기 전, 주문을 생성하지 않고 금액만 확정한다(재고·진열 상태·쿠폰·적립금 검증 포함).
// totalAmount는 쿠폰 할인과 적립금 사용이 모두 반영된, 실제로 토스페이먼츠에 청구할 금액이다.
async function priceCheckoutItems(
  items: CreateOrderItemInput[],
  userId: number,
  userCouponId?: number,
  mileageToUse?: number
): Promise<{
  totalAmount: number;
  discountAmount: number;
  mileageUsed: number;
  lineItems: PricedOrderLineItem[];
}> {
  if (items.length === 0) {
    throw new Error('주문할 상품이 없습니다.');
  }
  const db = await getDb();
  const { lineItems, subtotal } = await priceOrderItems(db, items);
  const discountAmount =
    userCouponId != null ? await validateAndPriceCoupon(db, userId, userCouponId, subtotal) : 0;
  const amountAfterCoupon = subtotal - discountAmount;
  const mileageUsed =
    mileageToUse != null ? await validateMileageUsage(db, userId, mileageToUse, amountAfterCoupon) : 0;

  return { lineItems, discountAmount, mileageUsed, totalAmount: amountAfterCoupon - mileageUsed };
}

async function createOrder(input: CreateOrderInput): Promise<number> {
  if (input.items.length === 0) {
    throw new Error('주문할 상품이 없습니다.');
  }

  const db = await getDb();
  const { lineItems, subtotal } = await priceOrderItems(db, input.items);
  const discountAmount =
    input.userCouponId != null
      ? await validateAndPriceCoupon(db, input.userId, input.userCouponId, subtotal)
      : 0;
  const amountAfterCoupon = subtotal - discountAmount;
  const mileageUsed =
    input.mileageToUse != null
      ? await validateMileageUsage(db, input.userId, input.mileageToUse, amountAfterCoupon)
      : 0;
  const totalAmount = amountAfterCoupon - mileageUsed;

  const { mileageEarnRate } = await getStoreSettings();
  const mileageEarned = calcMileageEarn(totalAmount, mileageEarnRate);

  const orderRow = await db
    .prepare(
      `INSERT INTO orders (user_id, payment_method, total_amount, discount_amount, user_coupon_id, mileage_used, mileage_earned, recipient_name, recipient_phone, recipient_address)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       RETURNING id`
    )
    .bind(
      input.userId,
      input.paymentMethod,
      totalAmount,
      discountAmount,
      input.userCouponId ?? null,
      mileageUsed,
      mileageEarned,
      input.recipientName.trim(),
      input.recipientPhone.trim(),
      input.recipientAddress.trim()
    )
    .first<{ id: number }>();

  const orderId = orderRow!.id;

  const placeholders = lineItems.map(() => '(?, ?, ?, ?, ?, ?)').join(', ');
  const values = lineItems.flatMap((item) => [
    orderId,
    item.productId,
    item.productName,
    item.optionLabel,
    item.quantity,
    item.price,
  ]);
  await db
    .prepare(
      `INSERT INTO order_items (order_id, product_id, product_name, option_label, quantity, price) VALUES ${placeholders}`
    )
    .bind(...values)
    .run();

  for (const item of input.items) {
    await db
      .prepare('UPDATE product_options SET stock = stock - ? WHERE id = ?')
      .bind(item.quantity, item.productOptionId)
      .run();
  }

  if (input.userCouponId != null) {
    await markUserCouponUsed(db, input.userCouponId, orderId);
  }

  await consumeMileageForOrder(db, input.userId, mileageUsed, orderId);
  await earnMileageForOrder(db, input.userId, mileageEarned, orderId);

  return orderId;
}

export {
  createOrder,
  formatOrderNo,
  getOrderById,
  getOrdersForAdmin,
  getOrdersForUser,
  getRecentOrdersForDashboard,
  getShippingOrders,
  getTopSellingProductsThisMonth,
  priceCheckoutItems,
  shipOrder,
  updateOrderStatus,
};

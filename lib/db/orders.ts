import { getDb } from '@/lib/cloudflare';
import { revertCouponUsage, validateAndPriceCoupon, markUserCouponUsed } from '@/lib/db/coupons';
import {
  applyMileageReversal,
  consumeMileageForOrder,
  earnMileageForOrder,
  validateMileageUsage,
} from '@/lib/db/mileage';
import { getStoreSettings } from '@/lib/db/settings';
import { calcMileageEarn } from '@/lib/mileage';

import type {
  CancelRequest,
  OrderItem,
  OrderRow,
  OrderStatus,
} from '@/app/(admin)/operate-admin/orders/_components/types';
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
  payment_key: string;
  refunded_amount: number;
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
  product_option_id: number | null;
  product_name: string;
  option_label: string;
  quantity: number;
  cancelled_quantity: number;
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
  refundedAmount: number;
  recipientName: string;
  recipientPhone: string;
  recipientAddress: string;
  carrier: string;
  trackingNumber: string;
  createdAt: string;
  items: OrderItem[];
  cancelRequests: CancelRequest[];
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
    id: row.id,
    productId: row.product_id,
    productOptionId: row.product_option_id,
    name: row.product_name,
    option: row.option_label,
    quantity: row.quantity,
    cancelledQuantity: row.cancelled_quantity,
    price: row.price,
    thumbnailUrl: row.thumbnail_url,
  };
}

// "상품명" 또는 "상품명 외 N건" 형태의 목록용 요약 문구.
function summarizeItemNames(items: OrderItem[]): string {
  return items.length <= 1 ? (items[0]?.name ?? '') : `${items[0].name} 외 ${items.length - 1}건`;
}

function toOrderRow(
  order: OrderDbRow & { user_name: string; user_phone: string },
  itemRows: OrderItemDbRow[],
  activeCancelRequest: CancelRequest | null
): OrderRow {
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
    refundedAmount: order.refunded_amount,
    recipient: {
      name: order.recipient_name,
      phone: order.recipient_phone,
      address: order.recipient_address,
    },
    items,
    activeCancelRequest,
  };
}

type CancelRequestRow = {
  id: number;
  order_id: number;
  status: '요청' | '승인' | '반려';
  reason: string;
  refund_amount: number;
  reject_reason: string;
  created_at: string;
  resolved_at: string | null;
};

type CancelRequestItemRow = {
  request_id: number;
  order_item_id: number;
  quantity: number;
  product_name: string;
  option_label: string;
  price: number;
};

function toCancelRequest(row: CancelRequestRow, itemRows: CancelRequestItemRow[]): CancelRequest {
  return {
    id: row.id,
    status: row.status,
    reason: row.reason,
    refundAmount: row.refund_amount,
    rejectReason: row.reject_reason,
    createdAt: row.created_at,
    resolvedAt: row.resolved_at,
    items: itemRows.map((item) => ({
      orderItemId: item.order_item_id,
      name: item.product_name,
      option: item.option_label,
      quantity: item.quantity,
      price: item.price,
    })),
  };
}

// 상태가 '취소요청'인 주문들의 처리 대기 중인(상태='요청') 요청만 한 번에 모아 가져온다.
// 주문목록/상세 화면에서 요청 내역·상품을 바로 보여주고 승인/반려 버튼을 노출하기 위해 쓴다.
async function getActiveCancelRequestsByOrderId(
  db: D1Database,
  orderIds: number[]
): Promise<Map<number, CancelRequest>> {
  const result = new Map<number, CancelRequest>();
  if (orderIds.length === 0) return result;

  const placeholders = orderIds.map(() => '?').join(', ');
  const { results: requests } = await db
    .prepare(
      `SELECT * FROM order_cancel_requests WHERE status = '요청' AND order_id IN (${placeholders})`
    )
    .bind(...orderIds)
    .all<CancelRequestRow>();

  if (requests.length === 0) return result;

  const requestIds = requests.map((r) => r.id);
  const itemPlaceholders = requestIds.map(() => '?').join(', ');
  const { results: items } = await db
    .prepare(
      `SELECT ri.request_id, ri.order_item_id, ri.quantity, oi.product_name, oi.option_label, oi.price
       FROM order_cancel_request_items ri
       JOIN order_items oi ON oi.id = ri.order_item_id
       WHERE ri.request_id IN (${itemPlaceholders})`
    )
    .bind(...requestIds)
    .all<CancelRequestItemRow>();

  const itemsByRequestId = new Map<number, CancelRequestItemRow[]>();
  for (const item of items) {
    const list = itemsByRequestId.get(item.request_id) ?? [];
    list.push(item);
    itemsByRequestId.set(item.request_id, list);
  }

  for (const request of requests) {
    result.set(request.order_id, toCancelRequest(request, itemsByRequestId.get(request.id) ?? []));
  }
  return result;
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

  const cancelRequestsByOrderId = await getActiveCancelRequestsByOrderId(
    db,
    orders.filter((order) => order.status === '취소요청').map((order) => order.id)
  );

  return orders.map((order) =>
    toOrderRow(order, itemsByOrderId.get(order.id) ?? [], cancelRequestsByOrderId.get(order.id) ?? null)
  );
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

// '배송중'·'배송완료'는 택배사/운송장번호가 입력된(=배송관리에서 발송 처리를 거친) 주문만
// 전환 가능하다. 그렇지 않으면 운송장 정보 없이 배송 단계만 앞서가는 상태가 된다.
async function updateOrderStatus(id: number, status: OrderStatus): Promise<void> {
  const db = await getDb();

  if (status === '배송중' || status === '배송완료') {
    const order = await db
      .prepare('SELECT carrier, tracking_number FROM orders WHERE id = ?')
      .bind(id)
      .first<{ carrier: string; tracking_number: string }>();
    if (!order?.carrier || !order?.tracking_number) {
      throw new Error('택배사·운송장번호가 입력되지 않은 주문입니다. 배송관리에서 발송 처리를 먼저 진행해 주세요.');
    }
  }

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

// 주문상세(마이페이지/취소요청 내역 포함)에서 쓰는 전체 취소/환불 요청 이력.
async function getCancelRequestsForOrder(db: D1Database, orderId: number): Promise<CancelRequest[]> {
  const { results: requests } = await db
    .prepare('SELECT * FROM order_cancel_requests WHERE order_id = ? ORDER BY id DESC')
    .bind(orderId)
    .all<CancelRequestRow>();
  if (requests.length === 0) return [];

  const requestIds = requests.map((r) => r.id);
  const placeholders = requestIds.map(() => '?').join(', ');
  const { results: items } = await db
    .prepare(
      `SELECT ri.request_id, ri.order_item_id, ri.quantity, oi.product_name, oi.option_label, oi.price
       FROM order_cancel_request_items ri
       JOIN order_items oi ON oi.id = ri.order_item_id
       WHERE ri.request_id IN (${placeholders})`
    )
    .bind(...requestIds)
    .all<CancelRequestItemRow>();

  const itemsByRequestId = new Map<number, CancelRequestItemRow[]>();
  for (const item of items) {
    const list = itemsByRequestId.get(item.request_id) ?? [];
    list.push(item);
    itemsByRequestId.set(item.request_id, list);
  }

  return requests.map((request) => toCancelRequest(request, itemsByRequestId.get(request.id) ?? []));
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

  const cancelRequests = await getCancelRequestsForOrder(db, orderId);

  return {
    id: order.id,
    orderNo: formatOrderNo(order.id, order.created_at),
    status: order.status,
    paymentMethod: order.payment_method,
    totalAmount: order.total_amount,
    discountAmount: order.discount_amount,
    mileageUsed: order.mileage_used,
    mileageEarned: order.mileage_earned,
    refundedAmount: order.refunded_amount,
    recipientName: order.recipient_name,
    recipientPhone: order.recipient_phone,
    recipientAddress: order.recipient_address,
    carrier: order.carrier,
    trackingNumber: order.tracking_number,
    createdAt: order.created_at,
    items: itemRows.map(toOrderItem),
    cancelRequests,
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
  // 토스페이먼츠 결제 승인 응답의 paymentKey. 이후 취소/환불 요청 승인 시 결제취소 API를
  // 호출하는 데 쓰인다.
  paymentKey: string;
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
  productOptionId: number;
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
      productOptionId: item.productOptionId,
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
      `INSERT INTO orders (user_id, payment_method, total_amount, discount_amount, user_coupon_id, mileage_used, mileage_earned, payment_key, recipient_name, recipient_phone, recipient_address)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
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
      input.paymentKey,
      input.recipientName.trim(),
      input.recipientPhone.trim(),
      input.recipientAddress.trim()
    )
    .first<{ id: number }>();

  const orderId = orderRow!.id;

  const placeholders = lineItems.map(() => '(?, ?, ?, ?, ?, ?, ?)').join(', ');
  const values = lineItems.flatMap((item) => [
    orderId,
    item.productId,
    item.productOptionId,
    item.productName,
    item.optionLabel,
    item.quantity,
    item.price,
  ]);
  await db
    .prepare(
      `INSERT INTO order_items (order_id, product_id, product_option_id, product_name, option_label, quantity, price) VALUES ${placeholders}`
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

export type RequestCancelItemInput = { orderItemId: number; quantity: number };

// 고객이 주문상세에서 취소/환불을 요청한다. 결제완료·배송준비 상태에서만, 그리고 처리
// 대기 중인(상태='요청') 요청이 없을 때만 새 요청을 만들 수 있다. 성공하면 주문 상태를
// '취소요청'으로 바꿔 기존 주문관리 화면의 취소·환불 필터에 그대로 노출시킨다.
async function requestOrderCancellation(
  userId: number,
  orderId: number,
  items: RequestCancelItemInput[],
  reason: string
): Promise<void> {
  if (items.length === 0) {
    throw new Error('취소할 상품을 선택해 주세요.');
  }
  if (!reason.trim()) {
    throw new Error('취소/환불 사유를 입력해 주세요.');
  }

  const db = await getDb();
  const order = await db
    .prepare('SELECT id, status FROM orders WHERE id = ? AND user_id = ?')
    .bind(orderId, userId)
    .first<{ id: number; status: OrderStatus }>();
  if (!order) {
    throw new Error('주문을 찾을 수 없습니다.');
  }
  if (order.status !== '결제완료' && order.status !== '배송준비') {
    throw new Error('현재 주문 상태에서는 취소/환불을 요청할 수 없습니다.');
  }

  const pending = await db
    .prepare(`SELECT id FROM order_cancel_requests WHERE order_id = ? AND status = '요청'`)
    .bind(orderId)
    .first<{ id: number }>();
  if (pending) {
    throw new Error('이미 처리 대기 중인 취소/환불 요청이 있습니다.');
  }

  for (const item of items) {
    if (item.quantity < 1) {
      throw new Error('취소 수량은 1개 이상이어야 합니다.');
    }
    const orderItem = await db
      .prepare('SELECT quantity, cancelled_quantity FROM order_items WHERE id = ? AND order_id = ?')
      .bind(item.orderItemId, orderId)
      .first<{ quantity: number; cancelled_quantity: number }>();
    if (!orderItem || item.quantity > orderItem.quantity - orderItem.cancelled_quantity) {
      throw new Error('취소 가능한 수량을 초과했습니다.');
    }
  }

  const requestRow = await db
    .prepare(
      `INSERT INTO order_cancel_requests (order_id, previous_status, reason) VALUES (?, ?, ?) RETURNING id`
    )
    .bind(orderId, order.status, reason.trim())
    .first<{ id: number }>();
  const requestId = requestRow!.id;

  const placeholders = items.map(() => '(?, ?, ?)').join(', ');
  const values = items.flatMap((item) => [requestId, item.orderItemId, item.quantity]);
  await db
    .prepare(`INSERT INTO order_cancel_request_items (request_id, order_item_id, quantity) VALUES ${placeholders}`)
    .bind(...values)
    .run();

  await db.prepare(`UPDATE orders SET status = '취소요청', updated_at = CURRENT_TIMESTAMP WHERE id = ?`).bind(orderId).run();
}

export type CancelApprovalPreview = {
  requestId: number;
  orderId: number;
  userId: number;
  paymentKey: string;
  previousStatus: OrderStatus;
  refundAmount: number;
  isFullyRefunded: boolean;
  mileageEarnedClawback: number;
  mileageUsedToRefund: number;
  userCouponId: number | null;
  items: { orderItemId: number; productOptionId: number | null; quantity: number }[];
};

// 관리자가 '승인' 버튼을 누르면 가장 먼저 호출한다. 토스페이먼츠에 실제로 청구할 취소
// 금액(refundAmount)을 계산만 하고 아무것도 쓰지 않는다 — 결제취소 API가 성공해야만
// commitCancelApproval로 실제 반영한다(결제 승인 흐름과 같은 패턴).
// refundAmount는 이 요청에 포함된 상품금액 합계에, 주문 전체의 "실결제 비율"
// (쿠폰 할인·적립금 사용을 뺀 뒤 실제 결제한 비율)을 곱해 구한다.
async function prepareCancelApproval(requestId: number): Promise<CancelApprovalPreview> {
  const db = await getDb();
  const request = await db
    .prepare(`SELECT * FROM order_cancel_requests WHERE id = ? AND status = '요청'`)
    .bind(requestId)
    .first<CancelRequestRow & { previous_status: OrderStatus }>();
  if (!request) {
    throw new Error('처리할 수 없는 요청입니다.');
  }

  const order = await db.prepare('SELECT * FROM orders WHERE id = ?').bind(request.order_id).first<OrderDbRow>();
  if (!order) {
    throw new Error('주문을 찾을 수 없습니다.');
  }

  const { results: requestItems } = await db
    .prepare(
      `SELECT ri.order_item_id, ri.quantity, oi.product_option_id, oi.price
       FROM order_cancel_request_items ri
       JOIN order_items oi ON oi.id = ri.order_item_id
       WHERE ri.request_id = ?`
    )
    .bind(requestId)
    .all<{ order_item_id: number; quantity: number; product_option_id: number | null; price: number }>();

  const itemsSubtotal = requestItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const orderSubtotal = order.total_amount + order.discount_amount + order.mileage_used;
  const refundRatio = orderSubtotal > 0 ? order.total_amount / orderSubtotal : 1;
  const remaining = order.total_amount - order.refunded_amount;
  const refundAmount = Math.max(0, Math.min(Math.round(itemsSubtotal * refundRatio), remaining));
  const isFullyRefunded = order.refunded_amount + refundAmount >= order.total_amount;

  return {
    requestId,
    orderId: order.id,
    userId: order.user_id,
    paymentKey: order.payment_key,
    previousStatus: request.previous_status,
    refundAmount,
    isFullyRefunded,
    mileageEarnedClawback:
      order.total_amount > 0 ? Math.round((order.mileage_earned * refundAmount) / order.total_amount) : 0,
    mileageUsedToRefund: isFullyRefunded ? order.mileage_used : 0,
    userCouponId: isFullyRefunded ? order.user_coupon_id : null,
    items: requestItems.map((item) => ({
      orderItemId: item.order_item_id,
      productOptionId: item.product_option_id,
      quantity: item.quantity,
    })),
  };
}

// 토스페이먼츠 결제취소 API가 성공한 뒤에만 호출한다. prepareCancelApproval이 계산한
// 숫자를 그대로 받아 재계산 없이 반영해, 실제로 청구한 금액과 DB 기록이 어긋나지 않게 한다.
async function commitCancelApproval(preview: CancelApprovalPreview): Promise<void> {
  const db = await getDb();

  await db
    .prepare(`UPDATE order_cancel_requests SET status = '승인', refund_amount = ?, resolved_at = CURRENT_TIMESTAMP WHERE id = ?`)
    .bind(preview.refundAmount, preview.requestId)
    .run();

  for (const item of preview.items) {
    await db
      .prepare('UPDATE order_items SET cancelled_quantity = cancelled_quantity + ? WHERE id = ?')
      .bind(item.quantity, item.orderItemId)
      .run();
    if (item.productOptionId != null) {
      await db
        .prepare('UPDATE product_options SET stock = stock + ? WHERE id = ?')
        .bind(item.quantity, item.productOptionId)
        .run();
    }
  }

  const nextStatus: OrderStatus = preview.isFullyRefunded ? '환불완료' : preview.previousStatus;
  await db
    .prepare('UPDATE orders SET refunded_amount = refunded_amount + ?, status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
    .bind(preview.refundAmount, nextStatus, preview.orderId)
    .run();

  if (preview.mileageEarnedClawback > 0 || preview.mileageUsedToRefund > 0) {
    await applyMileageReversal(db, preview.userId, preview.orderId, {
      refundUsed: preview.mileageUsedToRefund,
      clawbackEarned: preview.mileageEarnedClawback,
    });
  }
  if (preview.userCouponId != null) {
    await revertCouponUsage(db, preview.userCouponId);
  }
}

// 관리자가 '반려' 버튼을 누르면 호출한다. 결제취소 API를 부르지 않고, 재고/적립금/쿠폰도
// 건드리지 않는다. 주문은 요청 당시 상태(previous_status)로 되돌아간다.
async function rejectCancelRequest(requestId: number, rejectReason: string): Promise<void> {
  const db = await getDb();
  const request = await db
    .prepare(`SELECT order_id, previous_status FROM order_cancel_requests WHERE id = ? AND status = '요청'`)
    .bind(requestId)
    .first<{ order_id: number; previous_status: OrderStatus }>();
  if (!request) {
    throw new Error('처리할 수 없는 요청입니다.');
  }

  await db
    .prepare(`UPDATE order_cancel_requests SET status = '반려', reject_reason = ?, resolved_at = CURRENT_TIMESTAMP WHERE id = ?`)
    .bind(rejectReason.trim(), requestId)
    .run();
  await db
    .prepare('UPDATE orders SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
    .bind(request.previous_status, request.order_id)
    .run();
}

export {
  commitCancelApproval,
  createOrder,
  formatOrderNo,
  getOrderById,
  getOrdersForAdmin,
  getOrdersForUser,
  getRecentOrdersForDashboard,
  getShippingOrders,
  getTopSellingProductsThisMonth,
  prepareCancelApproval,
  priceCheckoutItems,
  rejectCancelRequest,
  requestOrderCancellation,
  shipOrder,
  updateOrderStatus,
};

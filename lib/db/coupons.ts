import { getDb } from '@/lib/cloudflare';
import { calcCouponDiscount, formatCouponDiscountLabel } from '@/lib/coupon';

import type {
  CouponFormValues,
  CouponIssuanceItem,
  CouponListItem,
  CouponStatus,
} from '@/app/(admin)/operate-admin/coupons/_components/types';

type CouponRow = {
  id: number;
  name: string;
  discount_type: 'fixed' | 'percent';
  discount_value: number;
  min_order_amount: number;
  max_discount_amount: number;
  valid_days: number;
  status: CouponStatus;
  created_at: string;
};

function toCouponListItem(row: CouponRow & { issued_count: number }): CouponListItem {
  return {
    id: row.id,
    name: row.name,
    discountType: row.discount_type,
    discountValue: row.discount_value,
    minOrderAmount: row.min_order_amount,
    maxDiscountAmount: row.max_discount_amount,
    validDays: row.valid_days,
    status: row.status,
    createdAt: row.created_at.slice(0, 10),
    issuedCount: row.issued_count,
  };
}

// 관리자 쿠폰관리 목록. 정책별 누적 발급 수(issued_count)를 함께 집계한다.
async function getCouponPolicies(): Promise<CouponListItem[]> {
  const db = await getDb();
  const { results } = await db
    .prepare(
      `SELECT c.*, COUNT(uc.id) AS issued_count
       FROM coupons c
       LEFT JOIN user_coupons uc ON uc.coupon_id = c.id
       GROUP BY c.id
       ORDER BY c.id DESC`
    )
    .all<CouponRow & { issued_count: number }>();
  return results.map(toCouponListItem);
}

// 발급 대상 선택지(회원 개별 발급, 전체 발급)용. 중지된 정책은 신규 발급 대상에서 제외한다.
async function getActiveCouponPolicies(): Promise<CouponListItem[]> {
  const policies = await getCouponPolicies();
  return policies.filter((policy) => policy.status === '사용');
}

function parseFormValues(values: CouponFormValues) {
  return {
    name: values.name.trim(),
    discountType: values.discountType,
    discountValue: Number(values.discountValue) || 0,
    minOrderAmount: Number(values.minOrderAmount) || 0,
    maxDiscountAmount: values.discountType === 'percent' ? Number(values.maxDiscountAmount) || 0 : 0,
    validDays: Number(values.validDays) || 0,
    status: values.status,
  };
}

async function createCouponPolicy(values: CouponFormValues): Promise<number> {
  const v = parseFormValues(values);
  const db = await getDb();
  const row = await db
    .prepare(
      `INSERT INTO coupons (name, discount_type, discount_value, min_order_amount, max_discount_amount, valid_days, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       RETURNING id`
    )
    .bind(v.name, v.discountType, v.discountValue, v.minOrderAmount, v.maxDiscountAmount, v.validDays, v.status)
    .first<{ id: number }>();
  return row!.id;
}

async function updateCouponPolicy(id: number, values: CouponFormValues): Promise<void> {
  const v = parseFormValues(values);
  const db = await getDb();
  await db
    .prepare(
      `UPDATE coupons
       SET name = ?, discount_type = ?, discount_value = ?, min_order_amount = ?,
           max_discount_amount = ?, valid_days = ?, status = ?
       WHERE id = ?`
    )
    .bind(v.name, v.discountType, v.discountValue, v.minOrderAmount, v.maxDiscountAmount, v.validDays, v.status, id)
    .run();
}

async function setCouponPolicyStatus(id: number, status: CouponStatus): Promise<void> {
  const db = await getDb();
  await db.prepare('UPDATE coupons SET status = ? WHERE id = ?').bind(status, id).run();
}

// 회원 1명에게 쿠폰을 발급한다. expires_at은 발급 시점에 coupons.valid_days로 고정 계산한다.
async function issueCouponToUser(couponId: number, userId: number): Promise<void> {
  const db = await getDb();
  const coupon = await db
    .prepare(`SELECT valid_days, status FROM coupons WHERE id = ?`)
    .bind(couponId)
    .first<{ valid_days: number; status: CouponStatus }>();
  if (!coupon || coupon.status !== '사용') {
    throw new Error('발급할 수 없는 쿠폰입니다.');
  }

  await db
    .prepare(
      `INSERT INTO user_coupons (coupon_id, user_id, expires_at)
       VALUES (?, ?, datetime(CURRENT_TIMESTAMP, '+' || ? || ' days'))`
    )
    .bind(couponId, userId, coupon.valid_days)
    .run();
}

// 현재 '정상' 상태인 회원 전체에게 일괄 발급한다. 발급된 인원 수를 반환한다.
async function issueCouponToAllMembers(couponId: number): Promise<number> {
  const db = await getDb();
  const coupon = await db
    .prepare(`SELECT valid_days, status FROM coupons WHERE id = ?`)
    .bind(couponId)
    .first<{ valid_days: number; status: CouponStatus }>();
  if (!coupon || coupon.status !== '사용') {
    throw new Error('발급할 수 없는 쿠폰입니다.');
  }

  const result = await db
    .prepare(
      `INSERT INTO user_coupons (coupon_id, user_id, expires_at)
       SELECT ?, id, datetime(CURRENT_TIMESTAMP, '+' || ? || ' days')
       FROM users WHERE status = '정상'`
    )
    .bind(couponId, coupon.valid_days)
    .run();

  return result.meta.changes;
}

type IssuanceRow = {
  id: number;
  member_name: string;
  member_email: string;
  issued_at: string;
  expires_at: string;
  used_at: string | null;
};

function toIssuanceStatus(row: IssuanceRow): CouponIssuanceItem['status'] {
  if (row.used_at) return '사용완료';
  if (row.expires_at < nowTimestamp()) return '기간만료';
  return '사용가능';
}

// SQLite CURRENT_TIMESTAMP와 같은 "YYYY-MM-DD HH:MM:SS" 형식(UTC)으로 맞춘 현재 시각 문자열.
function nowTimestamp(): string {
  return new Date().toISOString().slice(0, 19).replace('T', ' ');
}

// 특정 쿠폰 정책의 발급 내역(누구에게, 언제, 어떤 상태로). 관리자 화면 전용.
async function getCouponIssuances(couponId: number): Promise<CouponIssuanceItem[]> {
  const db = await getDb();
  const { results } = await db
    .prepare(
      `SELECT uc.id, u.name AS member_name, u.email AS member_email,
              uc.issued_at, uc.expires_at, uc.used_at
       FROM user_coupons uc
       JOIN users u ON u.id = uc.user_id
       WHERE uc.coupon_id = ?
       ORDER BY uc.id DESC`
    )
    .bind(couponId)
    .all<IssuanceRow>();

  return results.map((row) => ({
    id: row.id,
    memberName: row.member_name,
    memberEmail: row.member_email,
    issuedAt: row.issued_at.slice(0, 10),
    expiresAt: row.expires_at.slice(0, 10),
    usedAt: row.used_at ? row.used_at.slice(0, 10) : null,
    status: toIssuanceStatus(row),
  }));
}

export type CouponDisplayItem = {
  id: number;
  title: string;
  discountLabel: string;
  discountUnit: '%' | '원';
  condition: string;
  status: 'available' | 'used';
  note: string;
};

type UserCouponRow = {
  id: number;
  name: string;
  discount_type: 'fixed' | 'percent';
  discount_value: number;
  min_order_amount: number;
  max_discount_amount: number;
  issued_at: string;
  expires_at: string;
  used_at: string | null;
};

function formatWon(value: number): string {
  return `${value.toLocaleString('ko-KR')}원`;
}

function formatDate(value: string): string {
  return value.slice(0, 10).replaceAll('-', '.');
}

function toCouponDisplayItem(row: UserCouponRow): CouponDisplayItem {
  const expired = !row.used_at && row.expires_at < nowTimestamp();

  return {
    id: row.id,
    title: row.name,
    discountLabel: row.discount_type === 'fixed' ? row.discount_value.toLocaleString('ko-KR') : String(row.discount_value),
    discountUnit: row.discount_type === 'fixed' ? '원' : '%',
    condition: row.min_order_amount > 0 ? `${formatWon(row.min_order_amount)} 이상 구매 시 사용 가능` : '최소주문금액 없음',
    status: row.used_at || expired ? 'used' : 'available',
    note: row.used_at
      ? `사용완료 ${formatDate(row.used_at)}`
      : expired
        ? `기간만료 (~${formatDate(row.expires_at)})`
        : `${formatDate(row.expires_at)}까지`,
  };
}

// 마이페이지 쿠폰내역, 회원관리 상세의 '보유 쿠폰' 목록에서 공용으로 쓰는 표시용 쿼리.
async function getUserCouponsForDisplay(userId: number): Promise<CouponDisplayItem[]> {
  const db = await getDb();
  const { results } = await db
    .prepare(
      `SELECT uc.id, c.name, c.discount_type, c.discount_value, c.min_order_amount, c.max_discount_amount,
              uc.issued_at, uc.expires_at, uc.used_at
       FROM user_coupons uc
       JOIN coupons c ON c.id = uc.coupon_id
       WHERE uc.user_id = ?
       ORDER BY uc.id DESC`
    )
    .bind(userId)
    .all<UserCouponRow>();
  return results.map(toCouponDisplayItem);
}

export type AvailableCouponOption = {
  userCouponId: number;
  name: string;
  discountType: 'fixed' | 'percent';
  discountValue: number;
  maxDiscountAmount: number;
  minOrderAmount: number;
  expiresAt: string;
};

// 체크아웃에서 선택 가능한(미사용·미만료) 쿠폰 목록. 최소주문금액 충족 여부는 화면에서
// 현재 주문 금액과 비교해 판단한다(쿠폰 자체는 여기서 모두 내려준다).
async function getAvailableCouponsForCheckout(userId: number): Promise<AvailableCouponOption[]> {
  const db = await getDb();
  const { results } = await db
    .prepare(
      `SELECT uc.id AS user_coupon_id, c.name, c.discount_type, c.discount_value,
              c.max_discount_amount, c.min_order_amount, uc.expires_at
       FROM user_coupons uc
       JOIN coupons c ON c.id = uc.coupon_id
       WHERE uc.user_id = ? AND uc.used_at IS NULL AND uc.expires_at >= CURRENT_TIMESTAMP
       ORDER BY uc.expires_at ASC`
    )
    .bind(userId)
    .all<{
      user_coupon_id: number;
      name: string;
      discount_type: 'fixed' | 'percent';
      discount_value: number;
      max_discount_amount: number;
      min_order_amount: number;
      expires_at: string;
    }>();

  return results.map((row) => ({
    userCouponId: row.user_coupon_id,
    name: row.name,
    discountType: row.discount_type,
    discountValue: row.discount_value,
    maxDiscountAmount: row.max_discount_amount,
    minOrderAmount: row.min_order_amount,
    expiresAt: row.expires_at,
  }));
}

// 결제 금액 계산(priceCheckoutItems)과 주문 생성(createOrder) 양쪽에서 쓰는 쿠폰 검증.
// 본인 소유 + 미사용 + 미만료 쿠폰인지 DB에서 다시 확인하고, 할인 금액을 계산해 반환한다.
// (쿠폰을 실제로 "사용 처리"하지는 않는다 — 그건 markUserCouponUsed가 주문 생성 시에만 한다.)
async function validateAndPriceCoupon(
  db: D1Database,
  userId: number,
  userCouponId: number,
  subtotal: number
): Promise<number> {
  const coupon = await db
    .prepare(
      `SELECT c.discount_type, c.discount_value, c.max_discount_amount, c.min_order_amount
       FROM user_coupons uc
       JOIN coupons c ON c.id = uc.coupon_id
       WHERE uc.id = ? AND uc.user_id = ? AND uc.used_at IS NULL AND uc.expires_at >= CURRENT_TIMESTAMP`
    )
    .bind(userCouponId, userId)
    .first<{
      discount_type: 'fixed' | 'percent';
      discount_value: number;
      max_discount_amount: number;
      min_order_amount: number;
    }>();

  if (!coupon) {
    throw new Error('사용할 수 없는 쿠폰입니다.');
  }
  if (subtotal < coupon.min_order_amount) {
    throw new Error(`최소 주문금액 ${formatWon(coupon.min_order_amount)} 이상부터 사용할 수 있는 쿠폰입니다.`);
  }

  return calcCouponDiscount(subtotal, {
    discountType: coupon.discount_type,
    discountValue: coupon.discount_value,
    maxDiscountAmount: coupon.max_discount_amount,
  });
}

// 주문 생성이 성공했을 때만 호출해 쿠폰을 사용 처리한다. used_at IS NULL 조건으로 동시에
// 두 번 사용되는 것을 막는다(이미 사용된 경우 변경된 행이 없다는 뜻이라 에러를 던진다).
async function markUserCouponUsed(db: D1Database, userCouponId: number, orderId: number): Promise<void> {
  const updated = await db
    .prepare(`UPDATE user_coupons SET used_at = CURRENT_TIMESTAMP, order_id = ? WHERE id = ? AND used_at IS NULL RETURNING id`)
    .bind(orderId, userCouponId)
    .first<{ id: number }>();
  if (!updated) {
    throw new Error('이미 사용된 쿠폰입니다.');
  }
}

// 주문 전체 취소/환불이 승인됐을 때만 호출한다. 쿠폰을 다시 미사용 상태로 되돌려
// 고객이 재사용할 수 있게 한다(부분 취소/환불일 때는 호출하지 않는다 — 쿠폰은 주문
// 전체에 걸리는 할인이라 일부만 복구할 방법이 없다).
async function revertCouponUsage(db: D1Database, userCouponId: number): Promise<void> {
  await db
    .prepare('UPDATE user_coupons SET used_at = NULL, order_id = NULL WHERE id = ?')
    .bind(userCouponId)
    .run();
}

export {
  createCouponPolicy,
  formatCouponDiscountLabel,
  getActiveCouponPolicies,
  getAvailableCouponsForCheckout,
  getCouponIssuances,
  getCouponPolicies,
  getUserCouponsForDisplay,
  issueCouponToAllMembers,
  issueCouponToUser,
  markUserCouponUsed,
  revertCouponUsage,
  setCouponPolicyStatus,
  updateCouponPolicy,
  validateAndPriceCoupon,
};

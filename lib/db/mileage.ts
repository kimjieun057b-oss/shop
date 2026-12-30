import { getDb } from '@/lib/cloudflare';

// 현재 보유 적립금. 별도 잔액 컬럼 없이 원장(mileage_ledger)의 amount 합으로 구한다.
async function getMileageBalance(userId: number, db?: D1Database): Promise<number> {
  const conn = db ?? (await getDb());
  const row = await conn
    .prepare('SELECT COALESCE(SUM(amount), 0) AS balance FROM mileage_ledger WHERE user_id = ?')
    .bind(userId)
    .first<{ balance: number }>();
  return row?.balance ?? 0;
}

export type MileageHistoryItem = {
  id: number;
  date: string;
  label: string;
  amount: number;
  balanceAfter: number;
};

type LedgerRow = {
  id: number;
  type: '적립' | '사용' | '관리자지급' | '관리자차감';
  amount: number;
  balance_after: number;
  reason: string;
  created_at: string;
};

function toHistoryItem(row: LedgerRow): MileageHistoryItem {
  return {
    id: row.id,
    date: row.created_at.slice(0, 10).replaceAll('-', '.'),
    label: row.reason || row.type,
    amount: row.amount,
    balanceAfter: row.balance_after,
  };
}

// 마이페이지 적립금내역, 회원관리 상세의 '적립금' 탭에서 공용으로 쓰는 이력 조회.
async function getMileageHistoryForUser(userId: number): Promise<MileageHistoryItem[]> {
  const db = await getDb();
  const { results } = await db
    .prepare(
      `SELECT id, type, amount, balance_after, reason, created_at
       FROM mileage_ledger
       WHERE user_id = ?
       ORDER BY id DESC`
    )
    .bind(userId)
    .all<LedgerRow>();
  return results.map(toHistoryItem);
}

// 결제 금액 계산(priceCheckoutItems)과 주문 생성(createOrder) 양쪽에서 쓰는 적립금 사용 검증.
// 보유 잔액과 쿠폰 할인 적용 후 남은 결제금액을 넘지 않는지 다시 확인한다(사용 처리는 하지
// 않는다 — 그건 consumeMileageForOrder가 주문 생성 시에만 한다).
async function validateMileageUsage(
  db: D1Database,
  userId: number,
  mileageToUse: number,
  amountAfterCoupon: number
): Promise<number> {
  if (mileageToUse <= 0) return 0;

  const balance = await getMileageBalance(userId, db);
  if (mileageToUse > balance) {
    throw new Error('보유한 적립금이 부족합니다.');
  }
  if (mileageToUse > amountAfterCoupon) {
    throw new Error('적립금은 결제금액을 초과해 사용할 수 없습니다.');
  }

  return mileageToUse;
}

// 주문 생성이 성공했을 때만 호출해 적립금을 사용 처리한다(음수 원장 행 추가).
async function consumeMileageForOrder(db: D1Database, userId: number, amount: number, orderId: number): Promise<void> {
  if (amount <= 0) return;
  const balance = await getMileageBalance(userId, db);
  await db
    .prepare(
      `INSERT INTO mileage_ledger (user_id, type, amount, balance_after, reason, order_id)
       VALUES (?, '사용', ?, ?, '주문 결제 시 사용', ?)`
    )
    .bind(userId, -amount, balance - amount, orderId)
    .run();
}

// 주문 생성이 성공했을 때 "실 결제금액"을 기준으로 계산된 적립액을 지급한다(양수 원장 행 추가).
async function earnMileageForOrder(db: D1Database, userId: number, amount: number, orderId: number): Promise<void> {
  if (amount <= 0) return;
  const balance = await getMileageBalance(userId, db);
  await db
    .prepare(
      `INSERT INTO mileage_ledger (user_id, type, amount, balance_after, reason, order_id)
       VALUES (?, '적립', ?, ?, '주문 결제 적립', ?)`
    )
    .bind(userId, amount, balance + amount, orderId)
    .run();
}

// 관리자 회원관리 화면에서 수동으로 지급/차감한다. amount는 항상 양수(지급액/차감액)로 받고,
// isDeduct로 방향을 결정한다. 차감 시 보유 잔액을 넘으면 거부한다.
async function adjustMileageByAdmin(
  userId: number,
  amount: number,
  isDeduct: boolean,
  reason: string
): Promise<void> {
  if (amount <= 0) {
    throw new Error('지급/차감 금액은 1 이상이어야 합니다.');
  }

  const db = await getDb();
  const balance = await getMileageBalance(userId, db);
  const signedAmount = isDeduct ? -amount : amount;

  if (isDeduct && amount > balance) {
    throw new Error('차감할 금액이 보유 적립금보다 많습니다.');
  }

  await db
    .prepare(
      `INSERT INTO mileage_ledger (user_id, type, amount, balance_after, reason)
       VALUES (?, ?, ?, ?, ?)`
    )
    .bind(userId, isDeduct ? '관리자차감' : '관리자지급', signedAmount, balance + signedAmount, reason.trim())
    .run();
}

// 주문 취소/환불 승인 시 호출한다. refundUsed(이 주문에서 사용했던 적립금 환급)와
// clawbackEarned(이 주문으로 지급됐던 적립금 회수)를 각각 원장에 반영한다. 환수로 잔액이
// 음수가 될 수 있는데(이미 다른 곳에 써버린 경우), 별도로 막지 않고 그대로 기록한다.
async function applyMileageReversal(
  db: D1Database,
  userId: number,
  orderId: number,
  { refundUsed, clawbackEarned }: { refundUsed: number; clawbackEarned: number }
): Promise<void> {
  if (refundUsed > 0) {
    const balance = await getMileageBalance(userId, db);
    await db
      .prepare(
        `INSERT INTO mileage_ledger (user_id, type, amount, balance_after, reason, order_id)
         VALUES (?, '관리자지급', ?, ?, '주문 취소로 인한 사용 적립금 환급', ?)`
      )
      .bind(userId, refundUsed, balance + refundUsed, orderId)
      .run();
  }
  if (clawbackEarned > 0) {
    const balance = await getMileageBalance(userId, db);
    await db
      .prepare(
        `INSERT INTO mileage_ledger (user_id, type, amount, balance_after, reason, order_id)
         VALUES (?, '관리자차감', ?, ?, '주문 취소/환불로 인한 적립금 회수', ?)`
      )
      .bind(userId, -clawbackEarned, balance - clawbackEarned, orderId)
      .run();
  }
}

export {
  adjustMileageByAdmin,
  applyMileageReversal,
  consumeMileageForOrder,
  earnMileageForOrder,
  getMileageBalance,
  getMileageHistoryForUser,
  validateMileageUsage,
};

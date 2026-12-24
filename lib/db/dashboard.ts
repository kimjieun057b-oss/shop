import type { SalesPeriodDatum } from '@/components/domain/admin';
import { getDb } from '@/lib/cloudflare';

type SummaryDbRow = {
  today_sales: number;
  yesterday_sales: number;
  today_orders: number;
  yesterday_orders: number;
  new_members: number;
  pending_inquiries: number;
  shipping_pending: number;
  cancel_requests: number;
};

export type DashboardSummary = {
  todaySales: string;
  todaySalesChangeRate: number | null;
  todayOrders: number;
  todayOrdersChangeRate: number | null;
  newMembers: number;
  pendingInquiries: number;
  shippingPendingCount: number;
  cancelRequestCount: number;
};

// 전일 대비 증감률(%, 소수점 1자리). 전일 값이 0이면 나눗셈이 불가능하므로, 오늘도 0이면 0%로,
// 오늘은 0이 아니면(비교 기준이 없으므로) null을 반환해 화면에서 "집계 없음"으로 표시한다.
function calcChangeRate(today: number, yesterday: number): number | null {
  if (yesterday === 0) return today === 0 ? 0 : null;
  return Math.round(((today - yesterday) / yesterday) * 1000) / 10;
}

// 대시보드 요약용. "오늘"/"어제"는 created_at(UTC, SQLite CURRENT_TIMESTAMP 기준)의 날짜로
// 판단하므로 한국 시간 자정과 최대 9시간 오차가 있을 수 있다.
async function getDashboardSummary(): Promise<DashboardSummary> {
  const db = await getDb();
  const row = await db
    .prepare(
      `SELECT
         (SELECT COALESCE(SUM(total_amount), 0) FROM orders
           WHERE date(created_at) = date('now') AND status NOT IN ('취소요청', '환불완료')) AS today_sales,
         (SELECT COALESCE(SUM(total_amount), 0) FROM orders
           WHERE date(created_at) = date('now', '-1 day') AND status NOT IN ('취소요청', '환불완료')) AS yesterday_sales,
         (SELECT COUNT(*) FROM orders WHERE date(created_at) = date('now')) AS today_orders,
         (SELECT COUNT(*) FROM orders WHERE date(created_at) = date('now', '-1 day')) AS yesterday_orders,
         (SELECT COUNT(*) FROM users WHERE date(created_at) = date('now')) AS new_members,
         (SELECT COUNT(*) FROM cs_inquiries WHERE status = '답변대기') AS pending_inquiries,
         (SELECT COUNT(*) FROM orders WHERE status = '배송준비') AS shipping_pending,
         (SELECT COUNT(*) FROM orders WHERE status = '취소요청') AS cancel_requests`
    )
    .first<SummaryDbRow>();

  const data = row!;

  return {
    todaySales: `₩${data.today_sales.toLocaleString('ko-KR')}`,
    todaySalesChangeRate: calcChangeRate(data.today_sales, data.yesterday_sales),
    todayOrders: data.today_orders,
    todayOrdersChangeRate: calcChangeRate(data.today_orders, data.yesterday_orders),
    newMembers: data.new_members,
    pendingInquiries: data.pending_inquiries,
    shippingPendingCount: data.shipping_pending,
    cancelRequestCount: data.cancel_requests,
  };
}

type DailySalesRow = { d: string; amount: number };

type DayPoint = { date: string; amount: number };

function sum(days: DayPoint[]): number {
  return days.reduce((acc, d) => acc + d.amount, 0);
}

// "2026-12-24" -> "12.24"
function toDateLabel(dateStr: string): string {
  return dateStr.slice(5).replace('-', '.');
}

// days를 bucketSize일 단위로 묶어 합산한 포인트로 만든다(그래프 x축이 너무 촘촘해지지 않도록).
// 라벨은 각 구간의 마지막 날짜를 쓴다. value는 SalesTrendChart가 기대하는 단위(천원)로 변환한다.
function toTrendPoints(days: DayPoint[], bucketSize: number): SalesPeriodDatum['points'] {
  const points: SalesPeriodDatum['points'] = [];
  for (let i = 0; i < days.length; i += bucketSize) {
    const chunk = days.slice(i, i + bucketSize);
    points.push({
      label: toDateLabel(chunk[chunk.length - 1].date),
      value: Math.round(sum(chunk) / 1000),
    });
  }
  return points;
}

function buildPeriodDatum(
  period: number,
  label: string,
  days: DayPoint[],
  prevDays: DayPoint[],
  bucketSize: number
): SalesPeriodDatum {
  const total = sum(days);
  const prevTotal = sum(prevDays);
  const average = Math.round(total / days.length);
  const changeRate = calcChangeRate(total, prevTotal);

  const change =
    changeRate === null ? '비교 데이터 없음' : `${changeRate > 0 ? '+' : ''}${changeRate}%`;
  const compare =
    changeRate === null
      ? `이전 ${period}일의 비교 데이터가 없습니다.`
      : changeRate > 0
        ? `이전 ${period}일 대비 매출이 증가했습니다.`
        : changeRate < 0
          ? `이전 ${period}일 대비 매출이 감소했습니다.`
          : `이전 ${period}일과 매출이 동일합니다.`;

  return {
    period,
    label,
    total: `₩${total.toLocaleString('ko-KR')}`,
    average: `₩${average.toLocaleString('ko-KR')}`,
    change,
    compare,
    points: toTrendPoints(days, bucketSize),
  };
}

// 대시보드 매출 추이 그래프용. 최근 60일(UTC 날짜 기준) 일별 매출을 모아 "최근 7일"은 하루 단위,
// "최근 30일"은 5일 단위로 묶은 포인트를 만들고, 각각 바로 이전 동일 기간과 비교한 증감률을 낸다.
async function getSalesTrend(): Promise<SalesPeriodDatum[]> {
  const db = await getDb();
  const { results } = await db
    .prepare(
      `SELECT date(created_at) AS d, SUM(total_amount) AS amount
       FROM orders
       WHERE status NOT IN ('취소요청', '환불완료') AND date(created_at) >= date('now', '-59 days')
       GROUP BY d`
    )
    .all<DailySalesRow>();

  const byDate = new Map(results.map((r) => [r.d, r.amount]));

  const days: DayPoint[] = [];
  for (let i = 59; i >= 0; i--) {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() - i);
    const key = d.toISOString().slice(0, 10);
    days.push({ date: key, amount: byDate.get(key) ?? 0 });
  }

  const last7 = days.slice(-7);
  const prev7 = days.slice(-14, -7);
  const last30 = days.slice(-30);
  const prev30 = days.slice(-60, -30);

  return [
    buildPeriodDatum(7, '최근 7일', last7, prev7, 1),
    buildPeriodDatum(30, '최근 30일', last30, prev30, 5),
  ];
}

export { getDashboardSummary, getSalesTrend };

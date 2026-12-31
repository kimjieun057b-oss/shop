import { getDb } from '@/lib/cloudflare';

import type {
  CSInquiryListItem,
  CSInquiryStatus,
  CSInquiryType,
} from '@/app/(admin)/operate-admin/cs/_components/types';

import { formatOrderNo } from './orders';

type InquiryDbRow = {
  id: number;
  user_id: number;
  order_id: number | null;
  type: CSInquiryType;
  title: string;
  content: string;
  status: CSInquiryStatus;
  admin_reply: string | null;
  replied_at: string | null;
  created_at: string;
};

export type UserInquirySummary = {
  id: number;
  type: CSInquiryType;
  title: string;
  status: CSInquiryStatus;
  createdAt: string;
};

export type InquiryDetail = {
  id: number;
  orderNo: string | null;
  type: CSInquiryType;
  title: string;
  content: string;
  status: CSInquiryStatus;
  createdAt: string;
  adminReply: string | null;
  repliedAt: string | null;
};

// "2026-12-18 07:34:10" -> "2026-12-18"
function formatDate(value: string): string {
  return value.slice(0, 10);
}

// "2026-12-18 07:34:10" -> "2026-12-18 07:34" (초 제외). 관리자 화면 전용.
function formatDateTime(value: string): string {
  return value.slice(0, 16);
}

function toInquiryDetail(row: InquiryDbRow, orderNo: string | null): InquiryDetail {
  return {
    id: row.id,
    orderNo,
    type: row.type,
    title: row.title,
    content: row.content,
    status: row.status,
    createdAt: formatDate(row.created_at),
    adminReply: row.admin_reply,
    repliedAt: row.replied_at ? formatDate(row.replied_at) : null,
  };
}

async function getInquiriesForAdmin(): Promise<CSInquiryListItem[]> {
  const db = await getDb();
  const { results } = await db
    .prepare(
      `SELECT ci.*, u.name AS user_name, u.email AS user_email, o.id AS order_pk, o.created_at AS order_created_at
       FROM cs_inquiries ci
       JOIN users u ON u.id = ci.user_id
       LEFT JOIN orders o ON o.id = ci.order_id
       ORDER BY ci.id DESC`
    )
    .all<InquiryDbRow & { user_name: string; user_email: string; order_pk: number | null; order_created_at: string | null }>();

  return results.map((row) => ({
    id: row.id,
    memberName: row.user_name,
    memberEmail: row.user_email,
    orderNo: row.order_pk != null ? formatOrderNo(row.order_pk, row.order_created_at!) : null,
    type: row.type,
    title: row.title,
    content: row.content,
    status: row.status,
    createdAt: formatDateTime(row.created_at),
    adminReply: row.admin_reply,
    repliedAt: row.replied_at,
  }));
}

async function getInquiriesForUser(userId: number): Promise<UserInquirySummary[]> {
  const db = await getDb();
  const { results } = await db
    .prepare('SELECT * FROM cs_inquiries WHERE user_id = ? ORDER BY id DESC')
    .bind(userId)
    .all<InquiryDbRow>();

  return results.map((row) => ({
    id: row.id,
    type: row.type,
    title: row.title,
    status: row.status,
    createdAt: formatDate(row.created_at),
  }));
}

// 본인 문의가 아니면(= user_id 불일치) null을 반환한다.
async function getInquiryById(userId: number, id: number): Promise<InquiryDetail | null> {
  const db = await getDb();
  const row = await db
    .prepare(
      `SELECT ci.*, o.id AS order_pk, o.created_at AS order_created_at
       FROM cs_inquiries ci
       LEFT JOIN orders o ON o.id = ci.order_id
       WHERE ci.id = ? AND ci.user_id = ?`
    )
    .bind(id, userId)
    .first<InquiryDbRow & { order_pk: number | null; order_created_at: string | null }>();
  if (!row) return null;

  const orderNo = row.order_pk != null ? formatOrderNo(row.order_pk, row.order_created_at!) : null;
  return toInquiryDetail(row, orderNo);
}

type CreateInquiryInput = {
  userId: number;
  orderId: number | null;
  type: CSInquiryType;
  title: string;
  content: string;
};

async function createInquiry(input: CreateInquiryInput): Promise<number> {
  const db = await getDb();
  const row = await db
    .prepare(
      `INSERT INTO cs_inquiries (user_id, order_id, type, title, content)
       VALUES (?, ?, ?, ?, ?)
       RETURNING id`
    )
    .bind(input.userId, input.orderId, input.type, input.title.trim(), input.content.trim())
    .first<{ id: number }>();

  return row!.id;
}

// 답변을 처음 등록할 때만 replied_at을 현재 시각으로 고정하고, 이후 답변을 수정해도 유지한다.
async function replyToInquiry(id: number, reply: string): Promise<void> {
  const db = await getDb();
  await db
    .prepare(
      `UPDATE cs_inquiries
       SET status = '답변완료',
           admin_reply = ?,
           replied_at = COALESCE(replied_at, CURRENT_TIMESTAMP)
       WHERE id = ?`
    )
    .bind(reply.trim(), id)
    .run();
}

export { createInquiry, getInquiriesForAdmin, getInquiriesForUser, getInquiryById, replyToInquiry };

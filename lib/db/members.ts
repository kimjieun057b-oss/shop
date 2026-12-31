import { getDb } from '@/lib/cloudflare';

import type { MemberListItem, MemberStatus } from '@/app/(admin)/operate-admin/members/_components/types';

type MemberDbRow = {
  id: number;
  email: string;
  name: string;
  phone: string;
  status: MemberStatus;
  status_reason: string;
  created_at: string;
  last_login_at: string | null;
  order_count: number;
  total_spent: number;
  addr_recipient_name: string | null;
  addr_recipient_phone: string | null;
  addr_address: string | null;
};

// "010-1234-5678" -> "010-****-5678". 형식이 다르면 원본을 그대로 둔다.
function maskPhone(phone: string): string {
  const match = phone.match(/^(\d{2,3})-?(\d{3,4})-?(\d{4})$/);
  if (!match) return phone;
  return `${match[1]}-****-${match[3]}`;
}

// "2026-12-18 07:34:10" -> "2026-12-18 07:34"
function formatDateTime(value: string): string {
  const [datePart, timePart = ''] = value.split(' ');
  return `${datePart} ${timePart.slice(0, 5)}`;
}

function toMemberListItem(row: MemberDbRow): MemberListItem {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    phone: maskPhone(row.phone),
    status: row.status,
    statusReason: row.status_reason || null,
    createdAt: row.created_at.slice(0, 10),
    lastLoginAt: row.last_login_at ? formatDateTime(row.last_login_at) : '-',
    orderCount: row.order_count,
    totalSpent: row.total_spent,
    defaultAddress:
      row.addr_recipient_name != null
        ? {
            recipient: row.addr_recipient_name,
            phone: maskPhone(row.addr_recipient_phone ?? ''),
            address: row.addr_address ?? '',
          }
        : null,
  };
}

async function getMembersForAdmin(): Promise<MemberListItem[]> {
  const db = await getDb();
  const { results } = await db
    .prepare(
      `SELECT u.id, u.email, u.name, u.phone, u.status, u.status_reason, u.created_at, u.last_login_at,
              COALESCE(o.order_count, 0) AS order_count,
              COALESCE(o.total_spent, 0) AS total_spent,
              a.recipient_name AS addr_recipient_name,
              a.recipient_phone AS addr_recipient_phone,
              a.address AS addr_address
       FROM users u
       LEFT JOIN (
         SELECT user_id, COUNT(*) AS order_count, SUM(total_amount) AS total_spent
         FROM orders
         GROUP BY user_id
       ) o ON o.user_id = u.id
       LEFT JOIN addresses a ON a.user_id = u.id AND a.is_default = 1
       ORDER BY u.created_at DESC`
    )
    .all<MemberDbRow>();

  return results.map(toMemberListItem);
}

export { getMembersForAdmin };

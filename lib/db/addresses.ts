import { getDb } from '@/lib/cloudflare';

type AddressRow = {
  id: number;
  user_id: number;
  label: string;
  recipient_name: string;
  recipient_phone: string;
  address: string;
  is_default: number;
  created_at: string;
};

type Address = {
  id: number;
  label: string;
  recipientName: string;
  recipientPhone: string;
  address: string;
  isDefault: boolean;
  createdAt: string;
};

function toAddress(row: AddressRow): Address {
  return {
    id: row.id,
    label: row.label,
    recipientName: row.recipient_name,
    recipientPhone: row.recipient_phone,
    address: row.address,
    isDefault: row.is_default === 1,
    createdAt: row.created_at,
  };
}

async function getAddresses(userId: number): Promise<Address[]> {
  const db = await getDb();
  const { results } = await db
    .prepare('SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC')
    .bind(userId)
    .all<AddressRow>();
  return results.map(toAddress);
}

type AddressInput = {
  label: string;
  recipientName: string;
  recipientPhone: string;
  address: string;
  isDefault: boolean;
};

async function clearDefaultAddress(userId: number): Promise<void> {
  const db = await getDb();
  await db.prepare('UPDATE addresses SET is_default = 0 WHERE user_id = ?').bind(userId).run();
}

async function createAddress(userId: number, input: AddressInput): Promise<Address> {
  const db = await getDb();
  const { results: existing } = await db
    .prepare('SELECT COUNT(*) as count FROM addresses WHERE user_id = ?')
    .bind(userId)
    .all<{ count: number }>();
  const isFirstAddress = (existing[0]?.count ?? 0) === 0;
  const shouldBeDefault = input.isDefault || isFirstAddress;

  if (shouldBeDefault) {
    await clearDefaultAddress(userId);
  }

  const row = await db
    .prepare(
      `INSERT INTO addresses (user_id, label, recipient_name, recipient_phone, address, is_default)
       VALUES (?, ?, ?, ?, ?, ?)
       RETURNING *`
    )
    .bind(userId, input.label, input.recipientName, input.recipientPhone, input.address, shouldBeDefault ? 1 : 0)
    .first<AddressRow>();

  return toAddress(row!);
}

async function updateAddress(userId: number, id: number, input: AddressInput): Promise<void> {
  const db = await getDb();
  const { results: existing } = await db
    .prepare('SELECT COUNT(*) as count FROM addresses WHERE user_id = ?')
    .bind(userId)
    .all<{ count: number }>();
  const isOnlyAddress = (existing[0]?.count ?? 0) <= 1;
  const shouldBeDefault = input.isDefault || isOnlyAddress;

  if (shouldBeDefault) {
    await clearDefaultAddress(userId);
  }

  await db
    .prepare(
      `UPDATE addresses SET label = ?, recipient_name = ?, recipient_phone = ?, address = ?, is_default = ?
       WHERE id = ? AND user_id = ?`
    )
    .bind(
      input.label,
      input.recipientName,
      input.recipientPhone,
      input.address,
      shouldBeDefault ? 1 : 0,
      id,
      userId
    )
    .run();
}

async function deleteAddress(userId: number, id: number): Promise<void> {
  const db = await getDb();
  const deleted = await db
    .prepare('DELETE FROM addresses WHERE id = ? AND user_id = ? RETURNING is_default')
    .bind(id, userId)
    .first<{ is_default: number }>();

  if (deleted?.is_default === 1) {
    const next = await db
      .prepare('SELECT id FROM addresses WHERE user_id = ? ORDER BY id DESC LIMIT 1')
      .bind(userId)
      .first<{ id: number }>();
    if (next) {
      await db.prepare('UPDATE addresses SET is_default = 1 WHERE id = ?').bind(next.id).run();
    }
  }
}

async function setDefaultAddress(userId: number, id: number): Promise<void> {
  await clearDefaultAddress(userId);
  const db = await getDb();
  await db.prepare('UPDATE addresses SET is_default = 1 WHERE id = ? AND user_id = ?').bind(id, userId).run();
}

export { createAddress, deleteAddress, getAddresses, setDefaultAddress, updateAddress };
export type { Address, AddressInput };

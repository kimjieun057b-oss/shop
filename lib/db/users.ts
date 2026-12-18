import { getDb } from '@/lib/cloudflare';

type UserRow = {
  id: number;
  email: string;
  password_hash: string;
  name: string;
  phone: string;
  status: string;
  created_at: string;
  last_login_at: string | null;
};

type User = {
  id: number;
  email: string;
  name: string;
  phone: string;
  status: string;
  createdAt: string;
};

function toUser(row: UserRow): User {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    phone: row.phone,
    status: row.status,
    createdAt: row.created_at,
  };
}

async function findUserByEmail(email: string): Promise<(User & { passwordHash: string }) | null> {
  const db = await getDb();
  const row = await db.prepare('SELECT * FROM users WHERE email = ?').bind(email).first<UserRow>();
  return row ? { ...toUser(row), passwordHash: row.password_hash } : null;
}

async function findUserById(id: number): Promise<User | null> {
  const db = await getDb();
  const row = await db.prepare('SELECT * FROM users WHERE id = ?').bind(id).first<UserRow>();
  return row ? toUser(row) : null;
}

type CreateUserInput = {
  email: string;
  passwordHash: string;
  name: string;
  phone: string;
};

async function createUser(input: CreateUserInput): Promise<User> {
  const db = await getDb();
  const row = await db
    .prepare(
      `INSERT INTO users (email, password_hash, name, phone)
       VALUES (?, ?, ?, ?)
       RETURNING id, email, name, phone, status, created_at`
    )
    .bind(input.email, input.passwordHash, input.name, input.phone)
    .first<UserRow>();

  return toUser(row!);
}

async function getUserPasswordHash(id: number): Promise<string | null> {
  const db = await getDb();
  const row = await db
    .prepare('SELECT password_hash FROM users WHERE id = ?')
    .bind(id)
    .first<{ password_hash: string }>();
  return row?.password_hash ?? null;
}

type UpdateUserProfileInput = {
  name: string;
  phone: string;
};

async function updateUserProfile(id: number, input: UpdateUserProfileInput): Promise<User> {
  const db = await getDb();
  const row = await db
    .prepare(
      `UPDATE users SET name = ?, phone = ? WHERE id = ?
       RETURNING id, email, name, phone, status, created_at`
    )
    .bind(input.name, input.phone, id)
    .first<UserRow>();

  return toUser(row!);
}

async function updateUserPassword(id: number, passwordHash: string): Promise<void> {
  const db = await getDb();
  await db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').bind(passwordHash, id).run();
}

async function updateUserStatus(id: number, status: string): Promise<void> {
  const db = await getDb();
  await db.prepare('UPDATE users SET status = ? WHERE id = ?').bind(status, id).run();
}

async function updateLastLogin(id: number): Promise<void> {
  const db = await getDb();
  await db.prepare('UPDATE users SET last_login_at = CURRENT_TIMESTAMP WHERE id = ?').bind(id).run();
}

export {
  createUser,
  findUserByEmail,
  findUserById,
  getUserPasswordHash,
  updateLastLogin,
  updateUserPassword,
  updateUserProfile,
  updateUserStatus,
};
export type { User };

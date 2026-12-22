import { getDb } from '@/lib/cloudflare';

export type AdminRole = '대표운영자' | '부운영자';
export type AdminStatus = '활성' | '비활성';

type AdminUserRow = {
  id: number;
  email: string;
  password_hash: string;
  name: string;
  role: AdminRole;
  status: AdminStatus;
  created_at: string;
  last_login_at: string | null;
};

export type AdminUser = {
  id: number;
  email: string;
  name: string;
  role: AdminRole;
  status: AdminStatus;
  createdAt: string;
  lastLoginAt: string | null;
};

function toAdminUser(row: AdminUserRow): AdminUser {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    status: row.status,
    createdAt: row.created_at,
    lastLoginAt: row.last_login_at,
  };
}

async function getAdminUsers(): Promise<AdminUser[]> {
  const db = await getDb();
  const { results } = await db
    .prepare('SELECT * FROM admin_users ORDER BY id ASC')
    .all<AdminUserRow>();
  return results.map(toAdminUser);
}

async function findAdminByEmail(email: string): Promise<(AdminUser & { passwordHash: string }) | null> {
  const db = await getDb();
  const row = await db
    .prepare('SELECT * FROM admin_users WHERE email = ?')
    .bind(email)
    .first<AdminUserRow>();
  return row ? { ...toAdminUser(row), passwordHash: row.password_hash } : null;
}

async function updateAdminLastLogin(id: number): Promise<void> {
  const db = await getDb();
  await db.prepare('UPDATE admin_users SET last_login_at = CURRENT_TIMESTAMP WHERE id = ?').bind(id).run();
}

type CreateAdminUserInput = {
  name: string;
  email: string;
  passwordHash: string;
};

// 등록된 운영자가 한 명도 없을 때 생성되는 첫 계정이 대표운영자가 되고, 이후부터는 전부 부운영자다.
async function createAdminUser(input: CreateAdminUserInput): Promise<AdminUser> {
  const db = await getDb();
  const { results } = await db.prepare('SELECT COUNT(*) AS count FROM admin_users').all<{ count: number }>();
  const role: AdminRole = (results[0]?.count ?? 0) === 0 ? '대표운영자' : '부운영자';

  const row = await db
    .prepare(
      `INSERT INTO admin_users (email, password_hash, name, role)
       VALUES (?, ?, ?, ?)
       RETURNING *`
    )
    .bind(input.email, input.passwordHash, input.name, role)
    .first<AdminUserRow>();

  return toAdminUser(row!);
}

async function setAdminUserStatus(id: number, status: AdminStatus): Promise<void> {
  const db = await getDb();
  await db
    .prepare(`UPDATE admin_users SET status = ? WHERE id = ? AND role != '대표운영자'`)
    .bind(status, id)
    .run();
}

async function deleteAdminUser(id: number): Promise<void> {
  const db = await getDb();
  await db.prepare(`DELETE FROM admin_users WHERE id = ? AND role != '대표운영자'`).bind(id).run();
}

export {
  createAdminUser,
  deleteAdminUser,
  findAdminByEmail,
  getAdminUsers,
  setAdminUserStatus,
  updateAdminLastLogin,
};

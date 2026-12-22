import { cookies } from 'next/headers';

import { getKv } from '@/lib/cloudflare';

// 고객(users) 세션과 완전히 분리된 네임스페이스: 쿠키 이름과 KV 키 접두사를 모두 다르게 둔다.
const ADMIN_SESSION_COOKIE = 'admin_session';
const ADMIN_SESSION_TTL_SECONDS = 60 * 60 * 12; // 12시간
const ADMIN_SESSION_KV_PREFIX = 'admin_session:';

type AdminSessionUser = {
  id: number;
  email: string;
  name: string;
};

async function createAdminSession(user: AdminSessionUser): Promise<void> {
  const kv = await getKv();
  const sessionId = crypto.randomUUID();

  await kv.put(`${ADMIN_SESSION_KV_PREFIX}${sessionId}`, JSON.stringify(user), {
    expirationTtl: ADMIN_SESSION_TTL_SECONDS,
  });

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_SESSION_COOKIE, sessionId, {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    path: '/',
    maxAge: ADMIN_SESSION_TTL_SECONDS,
  });
}

async function getAdminSessionUser(): Promise<AdminSessionUser | null> {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  if (!sessionId) return null;

  const kv = await getKv();
  const raw = await kv.get(`${ADMIN_SESSION_KV_PREFIX}${sessionId}`);
  if (!raw) return null;

  return JSON.parse(raw) as AdminSessionUser;
}

async function destroyAdminSession(): Promise<void> {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;

  if (sessionId) {
    const kv = await getKv();
    await kv.delete(`${ADMIN_SESSION_KV_PREFIX}${sessionId}`);
  }

  cookieStore.delete(ADMIN_SESSION_COOKIE);
}

export { ADMIN_SESSION_COOKIE, createAdminSession, destroyAdminSession, getAdminSessionUser };
export type { AdminSessionUser };

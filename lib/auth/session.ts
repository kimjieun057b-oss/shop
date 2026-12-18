import { cookies } from 'next/headers';

import { getKv } from '@/lib/cloudflare';

const SESSION_COOKIE = 'session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7일
const SESSION_KV_PREFIX = 'session:';

type SessionUser = {
  id: number;
  email: string;
  name: string;
};

async function createSession(user: SessionUser): Promise<void> {
  const kv = await getKv();
  const sessionId = crypto.randomUUID();

  await kv.put(`${SESSION_KV_PREFIX}${sessionId}`, JSON.stringify(user), {
    expirationTtl: SESSION_TTL_SECONDS,
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, sessionId, {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  });
}

async function getSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(SESSION_COOKIE)?.value;
  if (!sessionId) return null;

  const kv = await getKv();
  const raw = await kv.get(`${SESSION_KV_PREFIX}${sessionId}`);
  if (!raw) return null;

  return JSON.parse(raw) as SessionUser;
}

async function updateSessionUser(patch: Partial<Omit<SessionUser, 'id'>>): Promise<void> {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(SESSION_COOKIE)?.value;
  if (!sessionId) return;

  const kv = await getKv();
  const raw = await kv.get(`${SESSION_KV_PREFIX}${sessionId}`);
  if (!raw) return;

  const current = JSON.parse(raw) as SessionUser;
  await kv.put(`${SESSION_KV_PREFIX}${sessionId}`, JSON.stringify({ ...current, ...patch }), {
    expirationTtl: SESSION_TTL_SECONDS,
  });
}

async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(SESSION_COOKIE)?.value;

  if (sessionId) {
    const kv = await getKv();
    await kv.delete(`${SESSION_KV_PREFIX}${sessionId}`);
  }

  cookieStore.delete(SESSION_COOKIE);
}

export { createSession, destroySession, getSessionUser, updateSessionUser };
export type { SessionUser };

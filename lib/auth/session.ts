import { cookies } from 'next/headers';

import { getKv } from '@/lib/cloudflare';
import { getUserStatus } from '@/lib/db/users';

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

  const user = JSON.parse(raw) as SessionUser;

  // 정지/탈퇴 처리는 세션 발급 이후에도 다음 요청부터 바로 반영되어야 하므로, 쿠키만 보고
  // 믿지 않고 매 요청마다 최신 상태를 확인한다. 이미 정상이 아니면 세션 자체를 지운다.
  const status = await getUserStatus(user.id);
  if (status !== '정상') {
    await kv.delete(`${SESSION_KV_PREFIX}${sessionId}`);
    return null;
  }

  return user;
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

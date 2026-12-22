import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

import { ADMIN_SESSION_COOKIE } from '@/lib/auth/admin-session';
import { getKv } from '@/lib/cloudflare';

const LOGIN_PATH = '/operate-admin/login';
const ADMIN_SESSION_KV_PREFIX = 'admin_session:';

export async function middleware(request: NextRequest) {
  if (request.nextUrl.pathname === LOGIN_PATH) {
    return NextResponse.next();
  }

  const sessionId = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  if (sessionId) {
    const kv = await getKv();
    const session = await kv.get(`${ADMIN_SESSION_KV_PREFIX}${sessionId}`);
    if (session) {
      return NextResponse.next();
    }
  }

  const loginUrl = new URL(LOGIN_PATH, request.url);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ['/operate-admin/:path*'],
};

import { getDb } from '@/lib/cloudflare';

// 재설정 링크의 유효기간. 이 시간이 지나면 토큰이 있어도 재설정할 수 없다.
const TOKEN_TTL_SECONDS = 60 * 30;

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

function generateRawToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

// 메일로 보낼 원본 토큰을 반환하고, DB에는 해시만 저장한다(메일이 유출돼도 토큰을 복원할 수 없게).
// 같은 회원이 이미 요청해 둔 미사용 토큰은 먼저 지워서, 유효한 링크가 항상 최신 1개만 남게 한다.
async function createPasswordResetToken(userId: number): Promise<string> {
  const db = await getDb();
  const token = generateRawToken();
  const tokenHash = await sha256Hex(token);
  const expiresAt = new Date(Date.now() + TOKEN_TTL_SECONDS * 1000).toISOString();

  await db
    .prepare('DELETE FROM password_reset_tokens WHERE user_id = ? AND used_at IS NULL')
    .bind(userId)
    .run();
  await db
    .prepare('INSERT INTO password_reset_tokens (user_id, token_hash, expires_at) VALUES (?, ?, ?)')
    .bind(userId, tokenHash, expiresAt)
    .run();

  return token;
}

type ResetTokenRow = { id: number; user_id: number };

// 재설정 페이지 진입 시 링크가 아직 유효한지만 확인한다(토큰을 소모하지 않음).
async function findValidPasswordResetToken(token: string): Promise<{ userId: number } | null> {
  const db = await getDb();
  const tokenHash = await sha256Hex(token);

  const row = await db
    .prepare(
      'SELECT id, user_id FROM password_reset_tokens WHERE token_hash = ? AND used_at IS NULL AND expires_at > ?'
    )
    .bind(tokenHash, new Date().toISOString())
    .first<ResetTokenRow>();

  return row ? { userId: row.user_id } : null;
}

// 실제로 비밀번호를 바꿀 때 호출한다. 유효하면 그 자리에서 사용 처리까지 해서 같은 링크를 재사용하지 못하게 한다.
async function consumePasswordResetToken(token: string): Promise<{ userId: number } | null> {
  const db = await getDb();
  const tokenHash = await sha256Hex(token);

  const row = await db
    .prepare(
      'SELECT id, user_id FROM password_reset_tokens WHERE token_hash = ? AND used_at IS NULL AND expires_at > ?'
    )
    .bind(tokenHash, new Date().toISOString())
    .first<ResetTokenRow>();
  if (!row) return null;

  await db
    .prepare('UPDATE password_reset_tokens SET used_at = CURRENT_TIMESTAMP WHERE id = ?')
    .bind(row.id)
    .run();

  return { userId: row.user_id };
}

export { consumePasswordResetToken, createPasswordResetToken, findValidPasswordResetToken };

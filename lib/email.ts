import { getEnv } from '@/lib/cloudflare';

const DEFAULT_FROM_ADDRESS = 'no-reply@example.com';

type SendPasswordResetEmailInput = {
  to: string;
  resetUrl: string;
  siteName: string;
};

// Cloudflare Email Sending 바인딩(env.EMAIL)으로 보낸다. 바인딩이 비어 있으면(로컬에서 미설정,
// 또는 발신 도메인이 아직 Cloudflare에 온보딩되지 않은 상태) 호출부가 사용자에게 안내할 수 있도록 던진다.
async function sendPasswordResetEmail({ to, resetUrl, siteName }: SendPasswordResetEmailInput): Promise<void> {
  const env = await getEnv();
  if (!env.EMAIL) {
    throw new Error('이메일 발송이 아직 설정되지 않았습니다. 관리자에게 문의해 주세요.');
  }

  const from = env.MAIL_FROM_ADDRESS || DEFAULT_FROM_ADDRESS;

  await env.EMAIL.send({
    from,
    to,
    subject: `[${siteName}] 비밀번호 재설정 안내`,
    html: `<p>안녕하세요, ${siteName}입니다.</p>
<p>아래 링크를 눌러 비밀번호를 재설정해 주세요. 이 링크는 30분간만 유효합니다.</p>
<p><a href="${resetUrl}">${resetUrl}</a></p>
<p>본인이 요청하지 않았다면 이 메일을 무시하셔도 됩니다.</p>`,
    text: `${siteName} 비밀번호 재설정 안내

아래 링크에서 비밀번호를 재설정해 주세요. (30분간 유효)
${resetUrl}

본인이 요청하지 않았다면 이 메일을 무시하셔도 됩니다.`,
  });
}

export { sendPasswordResetEmail };

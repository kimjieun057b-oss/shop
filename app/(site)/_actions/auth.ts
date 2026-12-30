'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';

import { hashPassword, verifyPassword } from '@/lib/auth/password';
import { createSession, destroySession } from '@/lib/auth/session';
import { clearGuestCart, getGuestCart } from '@/lib/cart/guest-cart';
import { mergeGuestCartItems } from '@/lib/db/cart';
import { consumePasswordResetToken, createPasswordResetToken } from '@/lib/db/password-reset';
import { createUser, findUserByEmail, updateLastLogin, updateUserPassword } from '@/lib/db/users';
import { sendPasswordResetEmail } from '@/lib/email';
import { getSiteConfig } from '@/lib/seo/site';

type AuthActionState = {
  error?: string;
};

type RequestPasswordResetState = {
  error?: string;
  success?: boolean;
};

type ResetPasswordState = {
  error?: string;
};

const signupSchema = z
  .object({
    name: z.string().trim().min(1, '이름을 입력해 주세요.'),
    email: z.string().trim().toLowerCase().email('올바른 이메일 형식이 아닙니다.'),
    phone: z.string().trim().min(1, '휴대폰번호를 입력해 주세요.'),
    password: z.string().min(8, '비밀번호는 8자 이상이어야 합니다.'),
    passwordConfirm: z.string(),
    agreeTerms: z.literal('on', { message: '이용약관에 동의해 주세요.' }),
  })
  .refine((data) => data.password === data.passwordConfirm, {
    message: '비밀번호가 일치하지 않습니다.',
    path: ['passwordConfirm'],
  });

async function mergeGuestCartOnLogin(userId: number): Promise<void> {
  const guestCart = await getGuestCart();
  if (guestCart.length === 0) return;
  await mergeGuestCartItems(userId, guestCart);
  await clearGuestCart();
}

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('올바른 이메일 형식이 아닙니다.'),
  password: z.string().min(1, '비밀번호를 입력해 주세요.'),
});

async function signupAction(_prevState: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const parsed = signupSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    phone: formData.get('phone'),
    password: formData.get('password'),
    passwordConfirm: formData.get('passwordConfirm'),
    agreeTerms: formData.get('agreeTerms'),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? '입력값을 확인해 주세요.' };
  }

  const { name, email, phone, password } = parsed.data;

  const existing = await findUserByEmail(email);
  if (existing) {
    return { error: '이미 가입된 이메일입니다.' };
  }

  const passwordHash = await hashPassword(password);
  const user = await createUser({ email, passwordHash, name, phone });
  await createSession({ id: user.id, email: user.email, name: user.name });
  await updateLastLogin(user.id);
  await mergeGuestCartOnLogin(user.id);

  redirect('/');
}

async function loginAction(_prevState: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? '입력값을 확인해 주세요.' };
  }

  const { email, password } = parsed.data;

  const user = await findUserByEmail(email);
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return { error: '이메일 또는 비밀번호가 올바르지 않습니다.' };
  }
  if (user.status === '정지') {
    return { error: '정지된 계정입니다. 고객센터에 문의해 주세요.' };
  }
  if (user.status === '탈퇴') {
    return { error: '탈퇴 처리된 계정입니다.' };
  }

  await createSession({ id: user.id, email: user.email, name: user.name });
  await updateLastLogin(user.id);
  await mergeGuestCartOnLogin(user.id);

  redirect('/');
}

async function logoutAction(): Promise<void> {
  await destroySession();
  redirect('/login');
}

const requestPasswordResetSchema = z.object({
  email: z.string().trim().toLowerCase().email('올바른 이메일 형식이 아닙니다.'),
});

// 가입 여부와 무관하게 항상 같은 성공 메시지를 반환한다(이메일로 회원 여부가 드러나지 않도록).
async function requestPasswordResetAction(
  _prevState: RequestPasswordResetState,
  formData: FormData
): Promise<RequestPasswordResetState> {
  const parsed = requestPasswordResetSchema.safeParse({ email: formData.get('email') });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? '입력값을 확인해 주세요.' };
  }

  const user = await findUserByEmail(parsed.data.email);
  if (user) {
    const siteConfig = await getSiteConfig();
    const token = await createPasswordResetToken(user.id);
    const resetUrl = `${siteConfig.url}/reset-password?token=${token}`;

    try {
      await sendPasswordResetEmail({ to: user.email, resetUrl, siteName: siteConfig.name });
    } catch (error) {
      return { error: error instanceof Error ? error.message : '메일 발송에 실패했습니다.' };
    }
  }

  return { success: true };
}

const resetPasswordSchema = z
  .object({
    token: z.string().min(1),
    newPassword: z.string().min(8, '새 비밀번호는 8자 이상이어야 합니다.'),
    newPasswordConfirm: z.string(),
  })
  .refine((data) => data.newPassword === data.newPasswordConfirm, {
    message: '새 비밀번호가 일치하지 않습니다.',
    path: ['newPasswordConfirm'],
  });

async function resetPasswordAction(
  _prevState: ResetPasswordState,
  formData: FormData
): Promise<ResetPasswordState> {
  const parsed = resetPasswordSchema.safeParse({
    token: formData.get('token'),
    newPassword: formData.get('newPassword'),
    newPasswordConfirm: formData.get('newPasswordConfirm'),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? '입력값을 확인해 주세요.' };
  }

  const consumed = await consumePasswordResetToken(parsed.data.token);
  if (!consumed) {
    return { error: '링크가 만료되었거나 이미 사용되었습니다. 다시 요청해 주세요.' };
  }

  const newHash = await hashPassword(parsed.data.newPassword);
  await updateUserPassword(consumed.userId, newHash);

  redirect('/login');
}

export { loginAction, logoutAction, requestPasswordResetAction, resetPasswordAction, signupAction };
export type { AuthActionState, RequestPasswordResetState, ResetPasswordState };

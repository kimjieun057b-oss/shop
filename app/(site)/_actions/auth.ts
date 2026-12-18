'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';

import { hashPassword, verifyPassword } from '@/lib/auth/password';
import { createSession, destroySession } from '@/lib/auth/session';
import { createUser, findUserByEmail, updateLastLogin } from '@/lib/db/users';

type AuthActionState = {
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

  redirect('/');
}

async function logoutAction(): Promise<void> {
  await destroySession();
  redirect('/login');
}

export { loginAction, logoutAction, signupAction };
export type { AuthActionState };

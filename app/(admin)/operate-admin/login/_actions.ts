'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';

import { verifyPassword } from '@/lib/auth/password';
import { createAdminSession, destroyAdminSession } from '@/lib/auth/admin-session';
import { findAdminByEmail, updateAdminLastLogin } from '@/lib/db/admin-users';

type AdminAuthActionState = {
  error?: string;
};

const adminLoginSchema = z.object({
  email: z.string().trim().toLowerCase().email('올바른 이메일 형식이 아닙니다.'),
  password: z.string().min(1, '비밀번호를 입력해 주세요.'),
});

async function adminLoginAction(
  _prevState: AdminAuthActionState,
  formData: FormData
): Promise<AdminAuthActionState> {
  const parsed = adminLoginSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? '입력값을 확인해 주세요.' };
  }

  const { email, password } = parsed.data;

  const admin = await findAdminByEmail(email);
  if (!admin || !(await verifyPassword(password, admin.passwordHash))) {
    return { error: '이메일 또는 비밀번호가 올바르지 않습니다.' };
  }
  if (admin.status !== '활성') {
    return { error: '비활성화된 관리자 계정입니다.' };
  }

  await createAdminSession({ id: admin.id, email: admin.email, name: admin.name });
  await updateAdminLastLogin(admin.id);

  redirect('/operate-admin');
}

async function adminLogoutAction(): Promise<void> {
  await destroyAdminSession();
  redirect('/operate-admin/login');
}

export { adminLoginAction, adminLogoutAction };
export type { AdminAuthActionState };

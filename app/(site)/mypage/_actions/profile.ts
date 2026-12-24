'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';

import { hashPassword, verifyPassword } from '@/lib/auth/password';
import { destroySession, getSessionUser, updateSessionUser } from '@/lib/auth/session';
import { getUserPasswordHash, updateUserPassword, updateUserProfile, updateUserStatus } from '@/lib/db/users';

type ProfileActionState = {
  error?: string;
  success?: boolean;
};

type WithdrawActionState = {
  error?: string;
};

const profileSchema = z.object({
  name: z.string().trim().min(1, '이름을 입력해 주세요.'),
  phone: z.string().trim().min(1, '휴대폰번호를 입력해 주세요.'),
});

async function updateProfileAction(
  _prevState: ProfileActionState,
  formData: FormData
): Promise<ProfileActionState> {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    return { error: '로그인이 필요합니다.' };
  }

  const parsed = profileSchema.safeParse({
    name: formData.get('name'),
    phone: formData.get('phone'),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? '입력값을 확인해 주세요.' };
  }

  const { name, phone } = parsed.data;
  await updateUserProfile(sessionUser.id, { name, phone });
  await updateSessionUser({ name });
  revalidatePath('/mypage');
  revalidatePath('/mypage/profile');

  return { success: true };
}

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, '현재 비밀번호를 입력해 주세요.'),
    newPassword: z.string().min(8, '새 비밀번호는 8자 이상이어야 합니다.'),
    newPasswordConfirm: z.string(),
  })
  .refine((data) => data.newPassword === data.newPasswordConfirm, {
    message: '새 비밀번호가 일치하지 않습니다.',
    path: ['newPasswordConfirm'],
  });

async function updatePasswordAction(
  _prevState: ProfileActionState,
  formData: FormData
): Promise<ProfileActionState> {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    return { error: '로그인이 필요합니다.' };
  }

  const parsed = passwordSchema.safeParse({
    currentPassword: formData.get('currentPassword'),
    newPassword: formData.get('newPassword'),
    newPasswordConfirm: formData.get('newPasswordConfirm'),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? '입력값을 확인해 주세요.' };
  }

  const { currentPassword, newPassword } = parsed.data;

  const storedHash = await getUserPasswordHash(sessionUser.id);
  if (!storedHash || !(await verifyPassword(currentPassword, storedHash))) {
    return { error: '현재 비밀번호가 올바르지 않습니다.' };
  }

  const newHash = await hashPassword(newPassword);
  await updateUserPassword(sessionUser.id, newHash);

  return { success: true };
}

const withdrawSchema = z.object({
  password: z.string().min(1, '비밀번호를 입력해 주세요.'),
});

// 탈퇴는 계정을 지우지 않고 status만 '탈퇴'로 바꾼다. 이후 로그인 시도는 loginAction이 막는다(기존 회원관리 정책과 동일).
async function withdrawAction(
  _prevState: WithdrawActionState,
  formData: FormData
): Promise<WithdrawActionState> {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    return { error: '로그인이 필요합니다.' };
  }

  const parsed = withdrawSchema.safeParse({ password: formData.get('password') });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? '입력값을 확인해 주세요.' };
  }

  const storedHash = await getUserPasswordHash(sessionUser.id);
  if (!storedHash || !(await verifyPassword(parsed.data.password, storedHash))) {
    return { error: '비밀번호가 올바르지 않습니다.' };
  }

  await updateUserStatus(sessionUser.id, '탈퇴');
  await destroySession();
  redirect('/');
}

export { updatePasswordAction, updateProfileAction, withdrawAction };
export type { ProfileActionState, WithdrawActionState };

import type { Metadata } from 'next';
import Link from 'next/link';

import { findValidPasswordResetToken } from '@/lib/db/password-reset';

import { ResetPasswordForm } from './_components/ResetPasswordForm';

export const metadata: Metadata = {
  title: '비밀번호 재설정',
};

export const dynamic = 'force-dynamic';

type ResetPasswordPageProps = {
  searchParams: Promise<{ token?: string }>;
};

export default async function ResetPasswordPage({ searchParams }: ResetPasswordPageProps) {
  const { token } = await searchParams;
  const valid = token ? await findValidPasswordResetToken(token) : null;

  if (!token || !valid) {
    return (
      <div className="mx-auto flex w-full max-w-100 flex-col gap-6 px-4 py-12 sm:py-16">
        <h1 className="text-xl font-semibold text-gray-900">비밀번호 재설정</h1>
        <p className="text-sm text-gray-500">
          링크가 만료되었거나 올바르지 않습니다. 비밀번호 찾기를 다시 시도해 주세요.
        </p>
        <Link href="/forgot-password" className="text-sm font-medium text-primary">
          비밀번호 찾기로 이동
        </Link>
      </div>
    );
  }

  return <ResetPasswordForm token={token} />;
}

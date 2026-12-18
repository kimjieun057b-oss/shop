import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { getSessionUser } from '@/lib/auth/session';

import { LoginForm } from './_components/LoginForm';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '로그인',
};

export default async function LoginPage() {
  const user = await getSessionUser();
  if (user) redirect('/');

  return <LoginForm />;
}

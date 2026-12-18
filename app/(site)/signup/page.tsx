import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { getSessionUser } from '@/lib/auth/session';

import { SignupForm } from './_components/SignupForm';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '회원가입',
};

export default async function SignupPage() {
  const user = await getSessionUser();
  if (user) redirect('/');

  return <SignupForm />;
}

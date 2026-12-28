import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { getSessionUser } from '@/lib/auth/session';
import { findUserById } from '@/lib/db/users';

import { ProfileForms } from './_components/ProfileForms';

export const metadata: Metadata = {
  title: '프로필 수정',
};

export const dynamic = 'force-dynamic';

export default async function ProfilePage() {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    redirect('/login');
  }

  const user = await findUserById(sessionUser.id);
  if (!user) {
    redirect('/login');
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-12">
      <h1 className="mb-8 text-xl font-semibold tracking-tight text-neutral-900 sm:text-2xl">
        프로필 수정
      </h1>
      <ProfileForms email={user.email} name={user.name} phone={user.phone} />
    </main>
  );
}

import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { getSessionUser } from '@/lib/auth/session';
import { getAddresses } from '@/lib/db/addresses';

import { AddressesPageClient } from './_components/AddressesPageClient';

export const metadata: Metadata = {
  title: '배송지 관리',
};

export const dynamic = 'force-dynamic';

export default async function AddressesPage() {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    redirect('/login');
  }

  const addresses = await getAddresses(sessionUser.id);

  return (
    <main className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-12">
      <h1 className="mb-8 text-xl font-semibold tracking-tight text-neutral-900 sm:text-2xl">
        배송지 관리
      </h1>
      <AddressesPageClient addresses={addresses} />
    </main>
  );
}

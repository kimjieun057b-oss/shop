import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { getSessionUser } from '@/lib/auth/session';
import { getCartItems } from '@/lib/db/cart';

import { CartPageClient } from './_components/CartPageClient';

export const metadata: Metadata = {
  title: '장바구니',
};

export const dynamic = 'force-dynamic';

export default async function CartPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect('/login');
  }

  const items = await getCartItems(user.id);

  return (
    <main className="mx-auto max-w-300 px-4 py-10 sm:px-6 sm:py-12">
      <h1 className="mb-8 text-xl font-semibold tracking-tight text-neutral-900 sm:text-2xl">
        장바구니
      </h1>
      <CartPageClient items={items} />
    </main>
  );
}

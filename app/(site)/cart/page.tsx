import type { Metadata } from 'next';

import { getSessionUser } from '@/lib/auth/session';
import { getGuestCart } from '@/lib/cart/guest-cart';
import { getCartItems, getCartItemsByOptionIds } from '@/lib/db/cart';

import { CartPageClient } from './_components/CartPageClient';

export const metadata: Metadata = {
  title: '장바구니',
};

export const dynamic = 'force-dynamic';

export default async function CartPage() {
  const user = await getSessionUser();
  const items = user ? await getCartItems(user.id) : await getCartItemsByOptionIds(await getGuestCart());

  return (
    <main className="mx-auto max-w-300 px-4 py-10 sm:px-6 sm:py-12">
      <h1 className="mb-8 text-xl font-semibold tracking-tight text-neutral-900 sm:text-2xl">
        장바구니
      </h1>
      <CartPageClient items={items} />
    </main>
  );
}

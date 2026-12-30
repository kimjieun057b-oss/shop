import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { getSessionUser } from '@/lib/auth/session';
import { getWishlistForUser } from '@/lib/db/wishlist';

import { WishlistClient } from './_components/WishlistClient';

export const metadata: Metadata = {
  title: '위시리스트',
};

export const dynamic = 'force-dynamic';

export default async function WishlistPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect('/login');
  }

  const items = await getWishlistForUser(user.id);

  return (
    <div>
      <h1 className="mb-6 text-xl font-semibold tracking-tight text-neutral-900 sm:text-2xl">
        위시리스트
      </h1>
      <WishlistClient items={items} />
    </div>
  );
}

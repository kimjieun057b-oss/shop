import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { getSessionUser } from '@/lib/auth/session';
import { getRecentViewsForUser } from '@/lib/db/recent-views';
import { getWishlistedProductIds } from '@/lib/db/wishlist';

import { clearRecentViewsAction, removeRecentViewAction } from '../../_actions/recent-views';
import { ProductCard } from '../../_components/ProductCard';
import { WishlistButton } from '../../_components/WishlistButton';

export const metadata: Metadata = {
  title: '최근 본 상품',
};

export const dynamic = 'force-dynamic';

export default async function RecentProductsPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect('/login');
  }

  const items = await getRecentViewsForUser(user.id);
  const wishlistedIds = await getWishlistedProductIds(user.id, items.map((item) => item.productId));

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-semibold tracking-tight text-neutral-900 sm:text-2xl">
          최근 본 상품
        </h1>
        {items.length > 0 && (
          <form action={clearRecentViewsAction}>
            <button
              type="submit"
              className="text-xs text-neutral-500 underline underline-offset-2 hover:text-black"
            >
              전체삭제
            </button>
          </form>
        )}
      </div>

      {items.length === 0 ? (
        <p className="py-24 text-center text-sm text-neutral-500">최근 본 상품이 없습니다.</p>
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3">
          {items.map((item) => (
            <div key={item.productId}>
              <ProductCard
                id={item.productId}
                name={item.name}
                thumbnailUrl={item.thumbnailUrl}
                price={item.price}
                discountPrice={item.discountPrice}
                wishlistButton={
                  <WishlistButton
                    productId={item.productId}
                    initialWishlisted={wishlistedIds.has(item.productId)}
                    isLoggedIn
                  />
                }
              />
              <form action={removeRecentViewAction.bind(null, item.productId)} className="mt-2 text-right">
                <button
                  type="submit"
                  className="text-xs text-neutral-400 underline underline-offset-2 hover:text-black"
                >
                  삭제
                </button>
              </form>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

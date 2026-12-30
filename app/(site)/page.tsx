import Link from 'next/link';

import { Button } from '@/components/common/Button';
import { getSessionUser } from '@/lib/auth/session';
import { getCategoryOptions } from '@/lib/db/categories';
import { getVisibleProducts } from '@/lib/db/products';
import { getWishlistedProductIds } from '@/lib/db/wishlist';

import { ProductCard } from './_components/ProductCard';
import { WishlistButton } from './_components/WishlistButton';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const [user, categories, newProducts, bestProducts] = await Promise.all([
    getSessionUser(),
    getCategoryOptions(),
    getVisibleProducts({ filter: 'new', limit: 8 }),
    getVisibleProducts({ filter: 'best', limit: 8 }),
  ]);

  const wishlistedIds = user
    ? await getWishlistedProductIds(user.id, [...newProducts, ...bestProducts].map((p) => p.id))
    : new Set<number>();

  return (
    <div className="mx-auto max-w-(--width-shop-canvas) px-4 sm:px-6 lg:px-9">
      <section className="flex flex-col items-center gap-6 py-20 text-center sm:py-28 lg:py-36">
        <h1 className="text-3xl font-bold tracking-tight uppercase sm:text-4xl lg:text-5xl">
          New Season, New Style
        </h1>
        <p className="max-w-md text-sm leading-relaxed text-neutral-500 sm:text-base">
          오늘 가장 주목받는 상품을 가장 먼저 만나보세요.
        </p>
        <Button
          nativeButton={false}
          render={<Link href="/products" />}
          variant="shopPrimary"
          size="large"
        >
          지금 쇼핑하기
        </Button>
      </section>

      {categories.length > 0 && (
        <section className="border-t border-neutral-200 py-12 sm:py-16">
          <h2 className="mb-6 text-sm font-semibold tracking-wide uppercase sm:mb-8">카테고리</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/products?category=${category.id}`}
                className="flex items-center justify-center border border-neutral-200 px-4 py-8 text-sm tracking-wide text-neutral-900 uppercase hover:border-black sm:py-10"
              >
                {category.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      {newProducts.length > 0 && (
        <section className="border-t border-neutral-200 py-12 sm:py-16">
          <div className="mb-6 flex items-end justify-between sm:mb-8">
            <h2 className="text-sm font-semibold tracking-wide uppercase">신상품</h2>
            <Link
              href="/products?filter=new"
              className="text-xs tracking-wide text-neutral-500 uppercase hover:text-black"
            >
              더보기
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
            {newProducts.map((product) => (
              <ProductCard
                key={product.id}
                id={product.id}
                name={product.name}
                thumbnailUrl={product.thumbnailUrl}
                price={product.price}
                discountPrice={product.discountPrice}
                isNew={product.isNew}
                isBest={product.isBest}
                wishlistButton={
                  <WishlistButton
                    productId={product.id}
                    initialWishlisted={wishlistedIds.has(product.id)}
                    isLoggedIn={user != null}
                  />
                }
              />
            ))}
          </div>
        </section>
      )}

      {bestProducts.length > 0 && (
        <section className="border-t border-neutral-200 py-12 sm:py-16">
          <div className="mb-6 flex items-end justify-between sm:mb-8">
            <h2 className="text-sm font-semibold tracking-wide uppercase">베스트</h2>
            <Link
              href="/products?filter=best"
              className="text-xs tracking-wide text-neutral-500 uppercase hover:text-black"
            >
              더보기
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
            {bestProducts.map((product) => (
              <ProductCard
                key={product.id}
                id={product.id}
                name={product.name}
                thumbnailUrl={product.thumbnailUrl}
                price={product.price}
                discountPrice={product.discountPrice}
                isNew={product.isNew}
                isBest={product.isBest}
                wishlistButton={
                  <WishlistButton
                    productId={product.id}
                    initialWishlisted={wishlistedIds.has(product.id)}
                    isLoggedIn={user != null}
                  />
                }
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

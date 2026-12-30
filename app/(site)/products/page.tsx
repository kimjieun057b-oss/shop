import type { Metadata } from 'next';
import Link from 'next/link';

import { getSessionUser } from '@/lib/auth/session';
import { getCategoryOptions } from '@/lib/db/categories';
import { getVisibleProductsPaged, type ProductSort } from '@/lib/db/products';
import { getWishlistedProductIds } from '@/lib/db/wishlist';

import { ProductCard } from '../_components/ProductCard';
import { WishlistButton } from '../_components/WishlistButton';

export const metadata: Metadata = {
  title: '전체 상품',
};

export const dynamic = 'force-dynamic';

const PAGE_SIZE = 20;

type RawParams = {
  category?: string;
  filter?: string;
  q?: string;
  sort?: string;
  page?: string;
};

type ProductsPageProps = {
  searchParams: Promise<RawParams>;
};

function buildHref(params: RawParams, overrides: RawParams) {
  const merged = { ...params, ...overrides };
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(merged)) {
    if (value) qs.set(key, value);
  }
  const query = qs.toString();
  return query ? `/products?${query}` : '/products';
}

const SORT_OPTIONS: { value: ProductSort; label: string }[] = [
  { value: 'latest', label: '최신순' },
  { value: 'price_asc', label: '낮은가격순' },
  { value: 'price_desc', label: '높은가격순' },
];

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const params = await searchParams;
  const categoryId = params.category ? Number(params.category) : undefined;
  const filter = params.filter === 'new' || params.filter === 'best' ? params.filter : undefined;
  const sort: ProductSort =
    params.sort === 'price_asc' || params.sort === 'price_desc' ? params.sort : 'latest';
  const page = params.page ? Math.max(1, Number(params.page) || 1) : 1;

  const [user, categories, { items, total }] = await Promise.all([
    getSessionUser(),
    getCategoryOptions(),
    getVisibleProductsPaged({ categoryId, filter, q: params.q, sort, page, pageSize: PAGE_SIZE }),
  ]);

  const wishlistedIds = user
    ? await getWishlistedProductIds(user.id, items.map((item) => item.id))
    : new Set<number>();

  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const selectedCategory = categories.find((category) => category.id === categoryId);

  const heading = params.q
    ? `'${params.q}' 검색결과`
    : filter === 'new'
      ? '신상품'
      : filter === 'best'
        ? '베스트'
        : (selectedCategory?.name ?? '전체 상품');

  return (
    <div className="mx-auto max-w-(--width-shop-canvas) px-4 py-10 sm:px-6 sm:py-12 lg:px-9">
      <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">{heading}</h1>
      <p className="mt-1 text-sm text-neutral-500">총 {total}개</p>

      <nav className="mt-8 flex flex-wrap gap-x-5 gap-y-2 border-b border-neutral-200 pb-4 text-xs sm:text-sm">
        <Link
          href={buildHref(params, { category: undefined, filter: undefined, page: undefined })}
          className={`uppercase tracking-wide ${
            !categoryId && !filter ? 'font-semibold text-black' : 'text-neutral-500 hover:text-black'
          }`}
        >
          전체
        </Link>
        {categories.map((category) => (
          <Link
            key={category.id}
            href={buildHref(params, {
              category: String(category.id),
              filter: undefined,
              page: undefined,
            })}
            className={`uppercase tracking-wide ${
              categoryId === category.id ? 'font-semibold text-black' : 'text-neutral-500 hover:text-black'
            }`}
          >
            {category.name}
          </Link>
        ))}
      </nav>

      <div className="mt-4 flex justify-end gap-4 text-xs">
        {SORT_OPTIONS.map((option) => (
          <Link
            key={option.value}
            href={buildHref(params, {
              sort: option.value === 'latest' ? undefined : option.value,
              page: undefined,
            })}
            className={`uppercase tracking-wide ${
              sort === option.value ? 'font-semibold text-black' : 'text-neutral-400 hover:text-black'
            }`}
          >
            {option.label}
          </Link>
        ))}
      </div>

      {items.length === 0 ? (
        <p className="py-24 text-center text-sm text-neutral-500">상품이 없습니다.</p>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((product) => (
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
      )}

      {pageCount > 1 && (
        <div className="mt-12 flex items-center justify-center gap-4 text-sm">
          <Link
            href={buildHref(params, { page: String(Math.max(1, page - 1)) })}
            aria-disabled={page <= 1}
            className={`uppercase tracking-wide ${
              page <= 1 ? 'pointer-events-none text-neutral-300' : 'text-neutral-700 hover:text-black'
            }`}
          >
            이전
          </Link>
          <span className="text-neutral-500">
            {page} / {pageCount}
          </span>
          <Link
            href={buildHref(params, { page: String(Math.min(pageCount, page + 1)) })}
            aria-disabled={page >= pageCount}
            className={`uppercase tracking-wide ${
              page >= pageCount ? 'pointer-events-none text-neutral-300' : 'text-neutral-700 hover:text-black'
            }`}
          >
            다음
          </Link>
        </div>
      )}
    </div>
  );
}

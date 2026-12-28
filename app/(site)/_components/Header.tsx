import Link from 'next/link';

import { MobileMenu } from './MobileMenu';
import { SearchForm } from './SearchForm';

type HeaderProps = {
  siteName: string;
  categories: { id: number; name: string }[];
  userName: string | null;
  cartCount: number;
};

function Header({ siteName, categories, userName, cartCount }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white">
      <div className="relative mx-auto flex h-16 max-w-(--width-shop-canvas) items-center justify-between gap-4 px-4 sm:px-6 lg:h-[66px] lg:px-9">
        <div className="flex items-center gap-6">
          <MobileMenu categories={categories} userName={userName} cartCount={cartCount} />
          <nav className="hidden items-center gap-5 lg:flex">
            <Link
              href="/products"
              className="text-xs tracking-wide text-neutral-600 uppercase hover:text-black"
            >
              전체
            </Link>
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/products?category=${category.id}`}
                className="text-xs tracking-wide text-neutral-600 uppercase hover:text-black"
              >
                {category.name}
              </Link>
            ))}
          </nav>
        </div>

        <Link
          href="/"
          className="absolute left-1/2 -translate-x-1/2 text-lg font-bold tracking-tight uppercase sm:text-xl"
        >
          {siteName}
        </Link>

        <div className="flex items-center gap-5">
          <SearchForm className="hidden w-40 lg:block" />
          <Link
            href={userName ? '/mypage' : '/login'}
            className="hidden text-xs tracking-wide text-neutral-700 uppercase hover:text-black lg:inline"
          >
            {userName ? '마이페이지' : '로그인'}
          </Link>
          <Link
            href="/cart"
            className="text-xs tracking-wide text-neutral-700 uppercase hover:text-black"
          >
            장바구니{cartCount > 0 ? `(${cartCount})` : ''}
          </Link>
        </div>
      </div>
    </header>
  );
}

export { Header };

'use client';

import Link from 'next/link';
import { useState } from 'react';

import { CloseIcon, MenuIcon } from './icons';
import { SearchForm } from './SearchForm';

type MobileMenuProps = {
  categories: { id: number; name: string }[];
  userName: string | null;
  cartCount: number;
};

function MobileMenu({ categories, userName, cartCount }: MobileMenuProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        aria-label="전체 메뉴 열기"
        onClick={() => setOpen(true)}
        className="flex size-8 items-center justify-center text-neutral-900 lg:hidden"
      >
        <MenuIcon className="size-5" />
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex flex-col bg-white lg:hidden">
          <div className="flex h-16 shrink-0 items-center justify-between border-b border-neutral-200 px-4 sm:px-6">
            <span className="text-sm font-semibold uppercase tracking-wide">메뉴</span>
            <button
              type="button"
              aria-label="메뉴 닫기"
              onClick={() => setOpen(false)}
              className="flex size-8 items-center justify-center text-neutral-900"
            >
              <CloseIcon className="size-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
            <SearchForm className="mb-8" />

            <nav className="flex flex-col gap-4">
              <Link
                href="/products"
                onClick={() => setOpen(false)}
                className="text-sm uppercase tracking-wide text-neutral-900"
              >
                전체 상품
              </Link>
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/products?category=${category.id}`}
                  onClick={() => setOpen(false)}
                  className="text-sm uppercase tracking-wide text-neutral-900"
                >
                  {category.name}
                </Link>
              ))}
            </nav>

            <div className="mt-10 flex flex-col gap-4 border-t border-neutral-200 pt-6">
              <Link
                href={userName ? '/mypage' : '/login'}
                onClick={() => setOpen(false)}
                className="text-sm text-neutral-700"
              >
                {userName ? `${userName}님 · 마이페이지` : '로그인'}
              </Link>
              <Link
                href="/cart"
                onClick={() => setOpen(false)}
                className="text-sm text-neutral-700"
              >
                장바구니{cartCount > 0 ? `(${cartCount})` : ''}
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export { MobileMenu };

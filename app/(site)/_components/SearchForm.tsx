'use client';

import { useSearchParams } from 'next/navigation';

import { SearchIcon } from './icons';

function SearchForm({ className }: { className?: string }) {
  const searchParams = useSearchParams();
  const defaultValue = searchParams.get('q') ?? '';

  return (
    <form action="/products" className={className}>
      <label className="flex items-center gap-2 border-b border-neutral-300 py-1.5 focus-within:border-black">
        <SearchIcon className="size-4 shrink-0 text-neutral-500" />
        <input
          type="search"
          name="q"
          defaultValue={defaultValue}
          placeholder="상품 검색"
          className="w-full text-sm text-neutral-900 outline-none placeholder:text-neutral-400"
        />
      </label>
    </form>
  );
}

export { SearchForm };

'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';

import { Button } from '@/components/common/Button';
import { CheckBox } from '@/components/common/CheckBox';

type WishlistItem = {
  id: number;
  name: string;
  thumbnailUrl: string;
  price: number;
  discountPrice: number | null;
};

function formatPrice(value: number) {
  return `${value.toLocaleString('ko-KR')}원`;
}

// 위시리스트 기능(찜 저장)은 아직 DB 연동 전이라 화면 안에서만 선택/삭제가 동작한다.
function WishlistClient({ items: initialItems }: { items: WishlistItem[] }) {
  const [items, setItems] = useState(initialItems);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(
    () => new Set(initialItems.map((item) => item.id))
  );

  function toggleSelected(id: number) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleAll() {
    setSelectedIds((prev) => (prev.size === items.length ? new Set() : new Set(items.map((i) => i.id))));
  }

  function removeItems(ids: Set<number>) {
    setItems((prev) => prev.filter((item) => !ids.has(item.id)));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      for (const id of ids) next.delete(id);
      return next;
    });
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 border border-neutral-200 py-20 text-center">
        <p className="text-sm text-neutral-500">찜한 상품이 없습니다.</p>
        <Button nativeButton={false} render={<Link href="/" />} variant="shopPrimary" size="small">
          쇼핑 계속하기
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between border-t border-black pt-4 pb-2">
        <CheckBox
          tone="shop"
          size="medium"
          checked={selectedIds.size === items.length}
          onCheckedChange={toggleAll}
          label={`전체선택 (${selectedIds.size}/${items.length})`}
        />
        <div className="flex gap-4 text-xs text-neutral-500">
          <button
            type="button"
            onClick={() => removeItems(selectedIds)}
            className="underline underline-offset-2 hover:text-black"
          >
            선택삭제
          </button>
          <button
            type="button"
            onClick={() => removeItems(new Set(items.map((item) => item.id)))}
            className="underline underline-offset-2 hover:text-black"
          >
            전체삭제
          </button>
        </div>
      </div>

      <div className="flex flex-col divide-y divide-neutral-100 border-t border-neutral-200">
        {items.map((item) => (
          <div key={item.id} className="flex items-center gap-4 py-5">
            <CheckBox
              tone="shop"
              size="medium"
              checked={selectedIds.has(item.id)}
              onCheckedChange={() => toggleSelected(item.id)}
              aria-label={`${item.name} 선택`}
            />
            <Link href={`/products/${item.id}`} className="shrink-0">
              <Image
                src={item.thumbnailUrl}
                alt=""
                width={96}
                height={96}
                className="size-24 bg-neutral-100 object-cover"
              />
            </Link>
            <div className="min-w-0 flex-1">
              <Link href={`/products/${item.id}`} className="text-sm text-neutral-900 hover:underline">
                {item.name}
              </Link>
              <p className="mt-1.5 text-sm font-semibold text-neutral-900">
                {formatPrice(item.discountPrice ?? item.price)}
              </p>
            </div>
            <div className="flex shrink-0 gap-2">
              <Button
                nativeButton={false}
                render={<Link href={`/products/${item.id}`} />}
                variant="shopOutline"
                size="small"
              >
                상품 보기
              </Button>
              <Button
                nativeButton={false}
                render={<Link href={`/products/${item.id}`} />}
                variant="shopPrimary"
                size="small"
              >
                바로구매
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export { WishlistClient };
export type { WishlistItem };

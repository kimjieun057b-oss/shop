'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';

import { Button } from '@/components/common/Button';
import { CheckBox } from '@/components/common/CheckBox';

import { removeCartItemAction, updateCartItemQuantityAction } from '../../_actions/cart';
import type { CartItemDetail } from '@/lib/db/cart';

function formatPrice(value: number) {
  return `${value.toLocaleString('ko-KR')}원`;
}

function CartPageClient({ items: initialItems }: { items: CartItemDetail[] }) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(
    () => new Set(initialItems.map((item) => item.id))
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const selectedItems = useMemo(
    () => items.filter((item) => selectedIds.has(item.id)),
    [items, selectedIds]
  );
  const totalPrice = selectedItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  function toggleSelected(id: number) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function handleQuantityChange(item: CartItemDetail, nextQuantity: number) {
    if (nextQuantity < 1 || nextQuantity > item.stock) return;

    const prevQuantity = item.quantity;
    setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, quantity: nextQuantity } : i)));

    const result = await updateCartItemQuantityAction(item.id, nextQuantity);
    if (result.error) {
      setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, quantity: prevQuantity } : i)));
      setErrorMessage(result.error);
    }
  }

  async function handleRemove(item: CartItemDetail) {
    setItems((prev) => prev.filter((i) => i.id !== item.id));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.delete(item.id);
      return next;
    });

    const result = await removeCartItemAction(item.id);
    if (result.error) {
      setItems((prev) => [item, ...prev]);
      setErrorMessage(result.error);
    }
  }

  function handleCheckout() {
    if (selectedItems.length === 0) {
      setErrorMessage('주문할 상품을 선택해 주세요.');
      return;
    }
    const ids = selectedItems.map((item) => item.id).join(',');
    router.push(`/checkout?cartItemIds=${ids}`);
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 py-20 text-center">
        <p className="text-neutral-500">장바구니가 비어 있습니다.</p>
        <Button nativeButton={false} render={<Link href="/" />} variant="shopPrimary" size="small">
          쇼핑 계속하기
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {errorMessage && <p className="text-sm text-red-600">{errorMessage}</p>}

      <div className="flex flex-col divide-y divide-neutral-100 border border-neutral-200">
        {items.map((item) => (
          <div key={item.id} className="flex items-center gap-3.5 p-4">
            <CheckBox
              tone="shop"
              size="medium"
              checked={selectedIds.has(item.id)}
              onCheckedChange={() => toggleSelected(item.id)}
              aria-label={`${item.name} 선택`}
            />
            <Image
              src={item.thumbnailUrl}
              alt={item.name}
              width={64}
              height={64}
              className="size-16 shrink-0 bg-neutral-100 object-cover"
            />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="truncate text-sm text-neutral-900">{item.name}</span>
              <span className="text-sm text-neutral-400">
                {item.color} / {item.size}
              </span>
              <span className="text-sm font-semibold text-neutral-900">{formatPrice(item.unitPrice)}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="수량 감소"
                onClick={() => handleQuantityChange(item, item.quantity - 1)}
                className="flex size-7 items-center justify-center border border-neutral-300 text-neutral-700 hover:border-black"
              >
                −
              </button>
              <span className="w-6 text-center text-sm text-neutral-900">{item.quantity}</span>
              <button
                type="button"
                aria-label="수량 증가"
                disabled={item.quantity >= item.stock}
                onClick={() => handleQuantityChange(item, item.quantity + 1)}
                className="flex size-7 items-center justify-center border border-neutral-300 text-neutral-700 hover:border-black disabled:cursor-not-allowed disabled:opacity-40"
              >
                +
              </button>
            </div>
            <span className="w-24 shrink-0 text-right text-sm font-semibold text-neutral-900">
              {formatPrice(item.unitPrice * item.quantity)}
            </span>
            <button
              type="button"
              onClick={() => handleRemove(item)}
              className="shrink-0 text-sm text-neutral-400 hover:text-black"
            >
              삭제
            </button>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between border-y border-neutral-200 py-4">
        <span className="text-sm text-neutral-700">선택 상품 {selectedItems.length}개 합계</span>
        <span className="text-lg font-bold text-neutral-900">{formatPrice(totalPrice)}</span>
      </div>

      <Button variant="shopPrimary" size="large" onClick={handleCheckout}>
        선택 상품 주문하기
      </Button>
    </div>
  );
}

export { CartPageClient };

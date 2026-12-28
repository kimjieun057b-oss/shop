'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';

import { Button } from '@/components/common/Button';
import { CheckBox } from '@/components/common/CheckBox';

import { removeCartItemAction, updateCartItemQuantityAction } from '../../_actions/cart';
import type { CartItemDetail } from '@/lib/db/cart';
import Image from 'next/image';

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
        <p className="text-gray-500">장바구니가 비어 있습니다.</p>
        <Button nativeButton={false} render={<Link href="/" />} size="small">
          쇼핑 계속하기
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {errorMessage && <p className="text-sm text-system-alert">{errorMessage}</p>}

      <div className="flex flex-col divide-y divide-gray-100 rounded-lg border border-gray-200">
        {items.map((item) => (
          <div key={item.id} className="flex items-center gap-3.5 p-4">
            <CheckBox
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
              className="size-16 shrink-0 rounded-md object-cover"
            />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="truncate text-sm font-medium text-gray-900">{item.name}</span>
              <span className="text-sm text-gray-400">
                {item.color} / {item.size}
              </span>
              <span className="text-sm font-semibold text-gray-800">{formatPrice(item.unitPrice)}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="수량 감소"
                onClick={() => handleQuantityChange(item, item.quantity - 1)}
                className="h-7 w-7 rounded border border-gray-300 bg-white text-gray-600 hover:bg-gray-100"
              >
                −
              </button>
              <span className="w-6 text-center text-sm font-medium text-gray-800">
                {item.quantity}
              </span>
              <button
                type="button"
                aria-label="수량 증가"
                disabled={item.quantity >= item.stock}
                onClick={() => handleQuantityChange(item, item.quantity + 1)}
                className="h-7 w-7 rounded border border-gray-300 bg-white text-gray-600 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                +
              </button>
            </div>
            <span className="w-24 shrink-0 text-right text-sm font-semibold text-gray-900">
              {formatPrice(item.unitPrice * item.quantity)}
            </span>
            <button
              type="button"
              onClick={() => handleRemove(item)}
              className="shrink-0 text-sm text-gray-400 hover:text-gray-600"
            >
              삭제
            </button>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 px-5 py-4">
        <span className="text-sm font-medium text-gray-700">
          선택 상품 {selectedItems.length}개 합계
        </span>
        <span className="text-lg font-bold text-gray-900">{formatPrice(totalPrice)}</span>
      </div>

      <Button size="large" onClick={handleCheckout}>
        선택 상품 주문하기
      </Button>
    </div>
  );
}

export { CartPageClient };

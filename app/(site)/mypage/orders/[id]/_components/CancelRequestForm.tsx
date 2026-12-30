'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Button } from '@/components/common/Button';
import { CheckBox } from '@/components/common/CheckBox';

import { requestOrderCancelAction } from '../../../../_actions/order-cancel';

type CancelableItem = {
  orderItemId: number;
  name: string;
  option: string;
  price: number;
  remainingQuantity: number;
};

function formatPrice(value: number) {
  return `${value.toLocaleString('ko-KR')}원`;
}

function CancelRequestForm({ orderId, items }: { orderId: number; items: CancelableItem[] }) {
  const router = useRouter();
  const [quantities, setQuantities] = useState<Record<number, number>>({});
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedCount = Object.values(quantities).filter((qty) => qty > 0).length;

  function toggleItem(item: CancelableItem, checked: boolean) {
    setQuantities((prev) => {
      const next = { ...prev };
      if (checked) {
        next[item.orderItemId] = item.remainingQuantity;
      } else {
        delete next[item.orderItemId];
      }
      return next;
    });
  }

  function setQuantity(item: CancelableItem, quantity: number) {
    const clamped = Math.max(1, Math.min(item.remainingQuantity, quantity));
    setQuantities((prev) => ({ ...prev, [item.orderItemId]: clamped }));
  }

  async function handleSubmit() {
    setError(null);
    if (selectedCount === 0) {
      setError('취소/환불할 상품을 선택해 주세요.');
      return;
    }
    if (!reason.trim()) {
      setError('취소/환불 사유를 입력해 주세요.');
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await requestOrderCancelAction(
        orderId,
        Object.entries(quantities)
          .filter(([, qty]) => qty > 0)
          .map(([orderItemId, quantity]) => ({ orderItemId: Number(orderItemId), quantity })),
        reason
      );
      if (result.error) {
        setError(result.error);
        return;
      }
      router.refresh();
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="mt-6 border border-neutral-200 p-5">
      <h2 className="mb-4 text-sm font-semibold text-neutral-900">취소/환불 요청</h2>

      <div className="flex flex-col divide-y divide-neutral-100">
        {items.map((item) => {
          const checked = (quantities[item.orderItemId] ?? 0) > 0;
          return (
            <div key={item.orderItemId} className="flex items-center gap-3 py-3">
              <CheckBox
                tone="shop"
                size="medium"
                checked={checked}
                onCheckedChange={(next) => toggleItem(item, next)}
                aria-label={`${item.name} 선택`}
              />
              <div className="min-w-0 flex-1 text-sm">
                <p className="text-neutral-900">{item.name}</p>
                <p className="text-neutral-400">
                  {item.option} · {formatPrice(item.price)}
                </p>
              </div>
              {checked && item.remainingQuantity > 1 && (
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    aria-label="취소 수량 감소"
                    onClick={() => setQuantity(item, (quantities[item.orderItemId] ?? 1) - 1)}
                    className="flex size-6 items-center justify-center border border-neutral-300 text-neutral-700 hover:border-black"
                  >
                    −
                  </button>
                  <span className="w-6 text-center text-sm">{quantities[item.orderItemId] ?? 1}</span>
                  <button
                    type="button"
                    aria-label="취소 수량 증가"
                    onClick={() => setQuantity(item, (quantities[item.orderItemId] ?? 1) + 1)}
                    className="flex size-6 items-center justify-center border border-neutral-300 text-neutral-700 hover:border-black"
                  >
                    +
                  </button>
                  <span className="text-xs text-neutral-400">/ {item.remainingQuantity}개</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <textarea
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        placeholder="취소/환불 사유를 입력해 주세요."
        rows={3}
        className="mt-4 w-full resize-none border border-neutral-300 p-2.5 text-sm focus:border-black focus:outline-none"
      />

      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

      <Button
        variant="shopOutline"
        size="small"
        className="mt-3"
        onClick={handleSubmit}
        disabled={isSubmitting}
      >
        취소/환불 요청하기
      </Button>
    </section>
  );
}

export { CancelRequestForm };
export type { CancelableItem };

'use client';

import { useState } from 'react';

import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';

import { createOrderAction } from '../../_actions/checkout';
import type { CheckoutLineItem } from './types';

const PAYMENT_METHODS = [
  '신용카드(토스페이먼츠)',
  '카카오페이(토스페이먼츠)',
  '네이버페이(토스페이먼츠)',
  '토스페이(토스페이먼츠)',
];

function formatPrice(value: number) {
  return `${value.toLocaleString('ko-KR')}원`;
}

type CheckoutFormProps = {
  items: CheckoutLineItem[];
  defaultName: string;
  defaultPhone: string;
};

function CheckoutForm({ items, defaultName, defaultPhone }: CheckoutFormProps) {
  const [recipientName, setRecipientName] = useState(defaultName);
  const [recipientPhone, setRecipientPhone] = useState(defaultPhone);
  const [recipientAddress, setRecipientAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const totalPrice = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  async function handleSubmit() {
    if (!recipientName.trim() || !recipientPhone.trim() || !recipientAddress.trim()) {
      setError('배송지 정보를 모두 입력해 주세요.');
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      const result = await createOrderAction({
        items: items.map((item) => ({
          productOptionId: item.productOptionId,
          quantity: item.quantity,
        })),
        cartItemIds: items.flatMap((item) => (item.cartItemId != null ? [item.cartItemId] : [])),
        recipientName,
        recipientPhone,
        recipientAddress,
        paymentMethod,
      });
      if (result.error) {
        setError(result.error);
        setIsSubmitting(false);
      }
      // 성공 시 createOrderAction 내부에서 주문완료 화면으로 redirect 한다.
    } catch (err) {
      // createOrderAction 성공 시 내부에서 redirect()를 호출하는데, 이는 digest가
      // "NEXT_REDIRECT"로 시작하는 특수 에러를 던지는 방식으로 동작한다. 그대로 다시 던져
      // Next.js가 실제 이동을 처리하게 둔다.
      if (err && typeof err === 'object' && 'digest' in err && typeof err.digest === 'string' && err.digest.startsWith('NEXT_REDIRECT')) {
        throw err;
      }
      setError('주문 처리 중 오류가 발생했습니다. 다시 시도해 주세요.');
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col divide-y divide-gray-100 rounded-lg border border-gray-200">
        {items.map((item) => (
          <div key={item.productOptionId} className="flex items-center gap-3.5 p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.thumbnailUrl}
              alt={item.name}
              className="size-16 shrink-0 rounded-md object-cover"
            />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="truncate text-sm font-medium text-gray-900">{item.name}</span>
              <span className="text-sm text-gray-400">
                {item.color} / {item.size} · {item.quantity}개
              </span>
            </div>
            <span className="shrink-0 text-sm font-semibold text-gray-900">
              {formatPrice(item.unitPrice * item.quantity)}
            </span>
          </div>
        ))}
      </section>

      <section className="flex flex-col gap-3.5 rounded-lg border border-gray-200 p-4.5">
        <h2 className="text-sm font-semibold text-gray-800">배송지 정보</h2>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="recipientName" className="text-sm text-gray-500">
            받는 사람
          </label>
          <Input
            id="recipientName"
            size="small"
            value={recipientName}
            onChange={(e) => setRecipientName(e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="recipientPhone" className="text-sm text-gray-500">
            연락처
          </label>
          <Input
            id="recipientPhone"
            size="small"
            placeholder="010-1234-5678"
            value={recipientPhone}
            onChange={(e) => setRecipientPhone(e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="recipientAddress" className="text-sm text-gray-500">
            배송지 주소
          </label>
          <Input
            id="recipientAddress"
            size="small"
            placeholder="예) 서울특별시 강남구 테헤란로 123, 4층"
            value={recipientAddress}
            onChange={(e) => setRecipientAddress(e.target.value)}
          />
        </div>
      </section>

      <section className="flex flex-col gap-3.5 rounded-lg border border-gray-200 p-4.5">
        <h2 className="text-sm font-semibold text-gray-800">결제 수단</h2>
        <select
          value={paymentMethod}
          onChange={(e) => setPaymentMethod(e.target.value)}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-700"
        >
          {PAYMENT_METHODS.map((method) => (
            <option key={method} value={method}>
              {method}
            </option>
          ))}
        </select>
        <p className="text-sm text-gray-400">
          ※ 결제 연동 전 단계로, 실제 결제창 없이 주문이 바로 생성됩니다.
        </p>
      </section>

      <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 px-5 py-4">
        <span className="text-sm font-medium text-gray-700">총 결제금액</span>
        <span className="text-lg font-bold text-gray-900">{formatPrice(totalPrice)}</span>
      </div>

      {error && <p className="text-sm text-system-alert">{error}</p>}

      <Button size="large" onClick={handleSubmit} disabled={isSubmitting}>
        {formatPrice(totalPrice)} 결제하기
      </Button>
    </div>
  );
}

export { CheckoutForm };

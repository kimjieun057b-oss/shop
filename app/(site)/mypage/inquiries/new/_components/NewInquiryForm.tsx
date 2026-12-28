'use client';

import { useActionState } from 'react';

import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Textarea } from '@/components/common/Textarea';

import { createInquiryAction } from '../../../_actions/inquiries';
import type { InquiryActionState } from '../../../_actions/inquiries';

const INITIAL_STATE: InquiryActionState = {};

const TYPE_OPTIONS = ['상품문의', '배송문의', '교환', '환불', '기타'] as const;

const SELECT_CLASS =
  'h-8.75 w-full border border-neutral-300 bg-white px-2.75 py-1 text-sm text-neutral-700 outline-none focus-visible:border-black focus-visible:ring-2 focus-visible:ring-black/10';
const INPUT_CLASS = 'rounded-none border-neutral-300 focus-visible:border-black focus-visible:ring-black/10';

type NewInquiryFormProps = {
  orders: Array<{ id: number; label: string }>;
};

function NewInquiryForm({ orders }: NewInquiryFormProps) {
  const [state, formAction, isPending] = useActionState(createInquiryAction, INITIAL_STATE);

  return (
    <form action={formAction} className="flex flex-col gap-4 border-t border-neutral-200 pt-6">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="type" className="text-sm text-neutral-500">
          문의 유형
        </label>
        <select id="type" name="type" defaultValue={TYPE_OPTIONS[0]} className={SELECT_CLASS}>
          {TYPE_OPTIONS.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </div>

      {orders.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <label htmlFor="orderId" className="text-sm text-neutral-500">
            관련 주문 (선택)
          </label>
          <select id="orderId" name="orderId" defaultValue="" className={SELECT_CLASS}>
            <option value="">선택 안 함</option>
            {orders.map((order) => (
              <option key={order.id} value={order.id}>
                {order.label}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        <label htmlFor="title" className="text-sm text-neutral-500">
          제목
        </label>
        <Input id="title" name="title" size="small" className={INPUT_CLASS} required />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="content" className="text-sm text-neutral-500">
          문의 내용
        </label>
        <Textarea
          id="content"
          name="content"
          rows={6}
          className="rounded-none border-neutral-300 focus-visible:border-black focus-visible:ring-black/10"
          required
        />
      </div>

      {state.error && <p className="text-sm text-red-600">{state.error}</p>}

      <Button
        type="submit"
        variant="shopPrimary"
        disabled={isPending}
        size="small"
        className="self-start"
      >
        {isPending ? '등록 중...' : '문의 등록'}
      </Button>
    </form>
  );
}

export { NewInquiryForm };

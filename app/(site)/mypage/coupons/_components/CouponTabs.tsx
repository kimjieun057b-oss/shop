'use client';

import { useState } from 'react';

import type { CouponDisplayItem } from '@/lib/db/coupons';
import { cn } from '@/lib/utils';

function CouponTabs({ coupons }: { coupons: CouponDisplayItem[] }) {
  const [tab, setTab] = useState<'available' | 'used'>('available');

  const available = coupons.filter((coupon) => coupon.status === 'available');
  const used = coupons.filter((coupon) => coupon.status === 'used');
  const visible = tab === 'available' ? available : used;

  return (
    <div>
      <div className="flex border-b border-black">
        <button
          type="button"
          onClick={() => setTab('available')}
          className={cn(
            '-mb-px flex-1 border-b-2 py-3.5 text-sm font-semibold',
            tab === 'available'
              ? 'border-black text-neutral-900'
              : 'border-transparent text-neutral-400 hover:text-neutral-700'
          )}
        >
          사용가능 ({available.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('used')}
          className={cn(
            '-mb-px flex-1 border-b-2 py-3.5 text-sm font-semibold',
            tab === 'used'
              ? 'border-black text-neutral-900'
              : 'border-transparent text-neutral-400 hover:text-neutral-700'
          )}
        >
          사용완료 / 기간만료 ({used.length})
        </button>
      </div>

      {visible.length === 0 ? (
        <p className="py-16 text-center text-sm text-neutral-500">쿠폰이 없습니다.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-neutral-100">
          {visible.map((coupon) => (
            <li
              key={coupon.id}
              className={cn('flex items-center gap-5 py-6', coupon.status === 'used' && 'opacity-40')}
            >
              <div className="w-28 shrink-0">
                <span className="text-xl font-bold text-neutral-900">{coupon.discountLabel}</span>
                <span className="ml-0.5 text-sm font-medium text-neutral-500">
                  {coupon.discountUnit === '%' ? '% 할인' : '원 할인'}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-neutral-900">{coupon.title}</p>
                <p className="mt-1 text-xs text-neutral-500">{coupon.condition}</p>
                <p className="mt-1 text-xs text-neutral-400">{coupon.note}</p>
              </div>
              <span className="shrink-0 text-xs font-semibold text-neutral-500">
                {coupon.status === 'available' ? '사용가능' : '사용완료'}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export { CouponTabs };

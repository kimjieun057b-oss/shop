'use client';

import { loadTossPayments } from '@tosspayments/tosspayments-sdk';
import type { TossPaymentsWidgets } from '@tosspayments/tosspayments-sdk';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';

import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import type { Address } from '@/lib/db/addresses';
import { calcCouponDiscount, formatCouponDiscountLabel } from '@/lib/coupon';
import { calcMaxUsableMileage } from '@/lib/mileage';

import { createPendingOrderAction } from '../../_actions/checkout';
import type { AvailableCouponOption, CheckoutLineItem } from './types';

const TOSS_CLIENT_KEY = process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY ?? '';
const MANUAL_ENTRY_VALUE = 'manual';
const INPUT_CLASS = 'rounded-none border-neutral-300 focus-visible:border-black focus-visible:ring-black/10';
const SELECT_CLASS =
  'h-8.75 w-full border border-neutral-300 bg-white px-2.75 py-1 text-sm text-neutral-700 outline-none focus-visible:border-black focus-visible:ring-2 focus-visible:ring-black/10';

function formatPrice(value: number) {
  return `${value.toLocaleString('ko-KR')}원`;
}

type CheckoutFormProps = {
  items: CheckoutLineItem[];
  defaultName: string;
  defaultPhone: string;
  defaultEmail: string;
  addresses: Address[];
  coupons: AvailableCouponOption[];
  mileageBalance: number;
  customerKey: string;
};

function CheckoutForm({
  items,
  defaultName,
  defaultPhone,
  defaultEmail,
  addresses,
  coupons,
  mileageBalance,
  customerKey,
}: CheckoutFormProps) {
  const defaultAddress = addresses.find((address) => address.isDefault) ?? addresses[0];

  const [selectedAddressId, setSelectedAddressId] = useState(
    defaultAddress ? String(defaultAddress.id) : MANUAL_ENTRY_VALUE
  );
  const [recipientName, setRecipientName] = useState(defaultAddress?.recipientName ?? defaultName);
  const [recipientPhone, setRecipientPhone] = useState(defaultAddress?.recipientPhone ?? defaultPhone);
  const [recipientAddress, setRecipientAddress] = useState(defaultAddress?.address ?? '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isWidgetReady, setWidgetReady] = useState(false);
  const [selectedCouponId, setSelectedCouponId] = useState<string>('');
  const [mileageInput, setMileageInput] = useState('');

  function handleSelectAddress(value: string) {
    setSelectedAddressId(value);
    if (value === MANUAL_ENTRY_VALUE) {
      setRecipientAddress('');
      return;
    }
    const address = addresses.find((item) => String(item.id) === value);
    if (!address) return;
    setRecipientName(address.recipientName);
    setRecipientPhone(address.recipientPhone);
    setRecipientAddress(address.address);
  }

  const widgetsRef = useRef<TossPaymentsWidgets | null>(null);

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const selectedCoupon = coupons.find((coupon) => String(coupon.userCouponId) === selectedCouponId);
  const isCouponEligible = !selectedCoupon || subtotal >= selectedCoupon.minOrderAmount;
  const discountAmount =
    selectedCoupon && isCouponEligible ? calcCouponDiscount(subtotal, selectedCoupon) : 0;
  const amountAfterCoupon = subtotal - discountAmount;
  const maxUsableMileage = calcMaxUsableMileage(mileageBalance, amountAfterCoupon);
  const mileageInputValue = Math.max(0, Number(mileageInput) || 0);
  const isMileageOverMax = mileageInputValue > maxUsableMileage;
  const mileageUsed = Math.min(mileageInputValue, maxUsableMileage);
  const totalPrice = amountAfterCoupon - mileageUsed;

  useEffect(() => {
    let cancelled = false;

    async function setupWidget() {
      if (!TOSS_CLIENT_KEY) {
        setError('결제 모듈 설정이 완료되지 않았습니다. 관리자에게 문의해 주세요.');
        return;
      }

      const tossPayments = await loadTossPayments(TOSS_CLIENT_KEY);
      if (cancelled) return;

      const widgets = tossPayments.widgets({ customerKey });
      widgetsRef.current = widgets;

      await widgets.setAmount({ currency: 'KRW', value: subtotal });
      await Promise.all([
        widgets.renderPaymentMethods({ selector: '#toss-payment-method', variantKey: 'DEFAULT' }),
        widgets.renderAgreement({ selector: '#toss-agreement', variantKey: 'AGREEMENT' }),
      ]);

      if (!cancelled) setWidgetReady(true);
    }

    setupWidget().catch(() => {
      if (!cancelled) setError('결제 모듈을 불러오지 못했습니다. 새로고침 후 다시 시도해 주세요.');
    });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customerKey]);

  // 쿠폰 선택이 바뀔 때마다 결제창에 표시되는 청구 금액도 함께 갱신한다.
  useEffect(() => {
    if (!isWidgetReady) return;
    widgetsRef.current?.setAmount({ currency: 'KRW', value: totalPrice }).catch(() => {});
  }, [isWidgetReady, totalPrice]);

  async function handleSubmit() {
    if (!recipientName.trim() || !recipientPhone.trim() || !recipientAddress.trim()) {
      setError('배송지 정보를 모두 입력해 주세요.');
      return;
    }
    const widgets = widgetsRef.current;
    if (!widgets) {
      setError('결제 모듈이 아직 준비되지 않았습니다. 잠시 후 다시 시도해 주세요.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    const pending = await createPendingOrderAction({
      items: items.map((item) => ({
        productOptionId: item.productOptionId,
        quantity: item.quantity,
      })),
      cartItemIds: items.flatMap((item) => (item.cartItemId != null ? [item.cartItemId] : [])),
      recipientName,
      recipientPhone,
      recipientAddress,
      paymentMethod: '토스페이먼츠',
      userCouponId: selectedCoupon && isCouponEligible ? selectedCoupon.userCouponId : undefined,
      mileageToUse: mileageUsed > 0 ? mileageUsed : undefined,
    });

    if (pending.error || !pending.orderId || !pending.orderName || pending.amount == null) {
      setError(pending.error ?? '주문 처리 중 오류가 발생했습니다.');
      setIsSubmitting(false);
      return;
    }

    try {
      // 결제창에 실제로 청구될 금액은, 화면 표시용이 아니라 서버가 방금 재계산한
      // 금액으로 맞춘다(결제창을 띄우는 사이 가격·재고가 바뀌었을 가능성 대비).
      await widgets.setAmount({ currency: 'KRW', value: pending.amount });
      await widgets.requestPayment({
        orderId: pending.orderId,
        orderName: pending.orderName,
        successUrl: `${window.location.origin}/checkout/success`,
        failUrl: `${window.location.origin}/checkout/fail`,
        customerEmail: defaultEmail || undefined,
        customerName: recipientName,
      });
      // 성공 시 브라우저가 successUrl로 이동하므로 이 아래 코드는 실행되지 않는다.
    } catch {
      // 결제창에서 취소하거나 승인 전에 실패한 경우. failUrl로도 이동할 수 있어 중복
      // 안내가 될 수 있지만, 이동하지 않고 창만 닫힌 경우를 대비해 에러를 띄운다.
      setError('결제가 완료되지 않았습니다. 다시 시도해 주세요.');
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col divide-y divide-neutral-100 border border-neutral-200">
        {items.map((item) => (
          <div key={item.productOptionId} className="flex items-center gap-3.5 p-4">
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
                {item.color} / {item.size} · {item.quantity}개
              </span>
            </div>
            <span className="shrink-0 text-sm font-semibold text-neutral-900">
              {formatPrice(item.unitPrice * item.quantity)}
            </span>
          </div>
        ))}
      </section>

      <section className="flex flex-col gap-3.5">
        <h2 className="text-xs font-semibold tracking-wide text-neutral-900 uppercase">배송지 정보</h2>

        {addresses.length > 0 && (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="savedAddress" className="text-sm text-neutral-500">
              저장된 배송지
            </label>
            <select
              id="savedAddress"
              className={SELECT_CLASS}
              value={selectedAddressId}
              onChange={(e) => handleSelectAddress(e.target.value)}
            >
              {addresses.map((address) => (
                <option key={address.id} value={address.id}>
                  {address.label || '배송지'}
                  {address.isDefault ? ' (기본배송지)' : ''} · {address.address}
                </option>
              ))}
              <option value={MANUAL_ENTRY_VALUE}>직접 입력</option>
            </select>
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <label htmlFor="recipientName" className="text-sm text-neutral-500">
            받는 사람
          </label>
          <Input
            id="recipientName"
            size="small"
            className={INPUT_CLASS}
            value={recipientName}
            onChange={(e) => setRecipientName(e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="recipientPhone" className="text-sm text-neutral-500">
            연락처
          </label>
          <Input
            id="recipientPhone"
            size="small"
            className={INPUT_CLASS}
            placeholder="010-1234-5678"
            value={recipientPhone}
            onChange={(e) => setRecipientPhone(e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="recipientAddress" className="text-sm text-neutral-500">
            배송지 주소
          </label>
          <Input
            id="recipientAddress"
            size="small"
            className={INPUT_CLASS}
            placeholder="예) 서울특별시 강남구 테헤란로 123, 4층"
            value={recipientAddress}
            onChange={(e) => setRecipientAddress(e.target.value)}
          />
        </div>
      </section>

      <section className="flex flex-col gap-3.5">
        <h2 className="text-xs font-semibold tracking-wide text-neutral-900 uppercase">쿠폰 사용</h2>
        {coupons.length === 0 ? (
          <p className="text-sm text-neutral-400">사용 가능한 쿠폰이 없습니다.</p>
        ) : (
          <div className="flex flex-col gap-1.5">
            <select
              aria-label="쿠폰 선택"
              className={SELECT_CLASS}
              value={selectedCouponId}
              onChange={(e) => setSelectedCouponId(e.target.value)}
            >
              <option value="">쿠폰 미사용</option>
              {coupons.map((coupon) => (
                <option
                  key={coupon.userCouponId}
                  value={coupon.userCouponId}
                  disabled={subtotal < coupon.minOrderAmount}
                >
                  {coupon.name} · {formatCouponDiscountLabel(coupon)}
                  {subtotal < coupon.minOrderAmount ? ` (최소주문금액 ${formatPrice(coupon.minOrderAmount)} 미달)` : ''}
                </option>
              ))}
            </select>
            {selectedCoupon && !isCouponEligible && (
              <p className="text-sm text-red-600">
                최소 주문금액 {formatPrice(selectedCoupon.minOrderAmount)} 이상부터 사용할 수 있는 쿠폰입니다.
              </p>
            )}
          </div>
        )}
      </section>

      <section className="flex flex-col gap-3.5">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold tracking-wide text-neutral-900 uppercase">적립금 사용</h2>
          <span className="text-xs text-neutral-400">보유 {formatPrice(mileageBalance)}</span>
        </div>
        {maxUsableMileage <= 0 ? (
          <p className="text-sm text-neutral-400">사용 가능한 적립금이 없습니다.</p>
        ) : (
          <div className="flex flex-col gap-1.5">
            <div className="flex gap-2">
              <Input
                size="small"
                type="number"
                min={0}
                max={maxUsableMileage}
                className={INPUT_CLASS}
                placeholder="사용할 적립금을 입력하세요"
                value={mileageInput}
                onChange={(e) => setMileageInput(e.target.value)}
              />
              <Button type="button" variant="outline" onClick={() => setMileageInput(String(maxUsableMileage))}>
                전액사용
              </Button>
            </div>
            {isMileageOverMax && (
              <p className="text-sm text-red-600">최대 {formatPrice(maxUsableMileage)}까지 사용할 수 있습니다.</p>
            )}
          </div>
        )}
      </section>

      <section className="flex flex-col gap-3.5">
        <h2 className="text-xs font-semibold tracking-wide text-neutral-900 uppercase">결제 수단</h2>
        <div id="toss-payment-method" />
        <div id="toss-agreement" />
        {!isWidgetReady && !error && (
          <p className="text-sm text-neutral-400">결제 모듈을 불러오는 중입니다...</p>
        )}
      </section>

      <div className="flex flex-col gap-2 border-y border-neutral-200 py-4">
        <div className="flex items-center justify-between text-sm text-neutral-500">
          <span>상품금액</span>
          <span>{formatPrice(subtotal)}</span>
        </div>
        {discountAmount > 0 && (
          <div className="flex items-center justify-between text-sm text-neutral-500">
            <span>쿠폰 할인</span>
            <span>-{formatPrice(discountAmount)}</span>
          </div>
        )}
        {mileageUsed > 0 && (
          <div className="flex items-center justify-between text-sm text-neutral-500">
            <span>적립금 사용</span>
            <span>-{formatPrice(mileageUsed)}</span>
          </div>
        )}
        <div className="flex items-center justify-between">
          <span className="text-sm text-neutral-700">총 결제금액</span>
          <span className="text-lg font-bold text-neutral-900">{formatPrice(totalPrice)}</span>
        </div>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <Button
        variant="shopPrimary"
        size="large"
        onClick={handleSubmit}
        disabled={isSubmitting || !isWidgetReady}
      >
        {formatPrice(totalPrice)} 결제하기
      </Button>
    </div>
  );
}

export { CheckoutForm };

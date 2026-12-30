// 쿠폰 할인액 계산 순수 함수. DB/서버 전용 API를 쓰지 않아 서버(lib/db/coupons.ts)와
// 클라이언트(체크아웃 화면의 예상 할인 표시) 양쪽에서 그대로 import해 쓸 수 있다.

export type CouponDiscountType = 'fixed' | 'percent';

export type CouponDiscountRule = {
  discountType: CouponDiscountType;
  discountValue: number;
  // 정률(percent) 쿠폰의 최대 할인 금액. 0이면 제한 없음(정액 쿠폰에서는 의미 없음).
  maxDiscountAmount: number;
};

// subtotal(쿠폰 적용 전 금액) 기준으로 할인 금액을 계산한다. 어떤 경우든 subtotal을
// 넘지 않도록 상한을 둔다.
function calcCouponDiscount(subtotal: number, coupon: CouponDiscountRule): number {
  if (subtotal <= 0) return 0;

  let discount =
    coupon.discountType === 'fixed'
      ? coupon.discountValue
      : Math.floor((subtotal * coupon.discountValue) / 100);

  if (coupon.discountType === 'percent' && coupon.maxDiscountAmount > 0) {
    discount = Math.min(discount, coupon.maxDiscountAmount);
  }

  return Math.min(discount, subtotal);
}

// "10% 할인 (최대 5,000원)" / "3,000원 할인" 형태의 표시용 라벨.
function formatCouponDiscountLabel(coupon: CouponDiscountRule): string {
  if (coupon.discountType === 'fixed') {
    return `${coupon.discountValue.toLocaleString('ko-KR')}원 할인`;
  }
  const cap = coupon.maxDiscountAmount > 0 ? ` (최대 ${coupon.maxDiscountAmount.toLocaleString('ko-KR')}원)` : '';
  return `${coupon.discountValue}% 할인${cap}`;
}

export { calcCouponDiscount, formatCouponDiscountLabel };

export type { AvailableCouponOption } from '@/lib/db/coupons';

export type CheckoutLineItem = {
  // 장바구니에서 들어온 항목일 때만 존재. 결제 완료 후 해당 장바구니 항목을 지우는 데 쓴다.
  cartItemId?: number;
  productOptionId: number;
  name: string;
  thumbnailUrl: string;
  color: string;
  size: number;
  unitPrice: number;
  quantity: number;
  stock: number;
};

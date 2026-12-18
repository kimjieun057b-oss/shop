'use server';

import { redirect } from 'next/navigation';

import { getSessionUser } from '@/lib/auth/session';
import { removeCartItems } from '@/lib/db/cart';
import { createOrder } from '@/lib/db/orders';

type CreateOrderActionInput = {
  items: { productOptionId: number; quantity: number }[];
  // 체크아웃 완료 후 장바구니에서 지울 항목. "바로 구매"로 들어온 경우 빈 배열을 넘긴다.
  cartItemIds: number[];
  recipientName: string;
  recipientPhone: string;
  recipientAddress: string;
  paymentMethod: string;
};

type CreateOrderActionResult = { error?: string };

async function createOrderAction(input: CreateOrderActionInput): Promise<CreateOrderActionResult> {
  const user = await getSessionUser();
  if (!user) return { error: '로그인이 필요합니다.' };

  if (!input.recipientName.trim() || !input.recipientPhone.trim() || !input.recipientAddress.trim()) {
    return { error: '배송지 정보를 모두 입력해 주세요.' };
  }

  let orderId: number;
  try {
    orderId = await createOrder({
      userId: user.id,
      recipientName: input.recipientName,
      recipientPhone: input.recipientPhone,
      recipientAddress: input.recipientAddress,
      paymentMethod: input.paymentMethod,
      items: input.items,
    });
  } catch (error) {
    return { error: error instanceof Error ? error.message : '주문 처리 중 오류가 발생했습니다.' };
  }

  if (input.cartItemIds.length > 0) {
    await removeCartItems(user.id, input.cartItemIds);
  }

  redirect(`/orders/${orderId}/complete`);
}

export { createOrderAction };

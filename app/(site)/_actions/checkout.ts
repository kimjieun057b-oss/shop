'use server';

import { redirect } from 'next/navigation';

import { getSessionUser } from '@/lib/auth/session';
import { getEnv, getKv } from '@/lib/cloudflare';
import { removeCartItems } from '@/lib/db/cart';
import { createOrder, priceCheckoutItems } from '@/lib/db/orders';
import type { CreateOrderItemInput } from '@/lib/db/orders';

const PENDING_ORDER_KV_PREFIX = 'pending_order:';
const PENDING_ORDER_TTL_SECONDS = 60 * 30; // 결제창에서 머무를 수 있는 최대 시간

type PendingOrderDraft = {
  userId: number;
  recipientName: string;
  recipientPhone: string;
  recipientAddress: string;
  paymentMethod: string;
  items: CreateOrderItemInput[];
  // 체크아웃 완료 후 장바구니에서 지울 항목. "바로 구매"로 들어온 경우 빈 배열이다.
  cartItemIds: number[];
  totalAmount: number;
  userCouponId?: number;
  mileageToUse?: number;
};

type CreatePendingOrderInput = {
  items: CreateOrderItemInput[];
  cartItemIds: number[];
  recipientName: string;
  recipientPhone: string;
  recipientAddress: string;
  paymentMethod: string;
  userCouponId?: number;
  mileageToUse?: number;
};

type CreatePendingOrderResult = {
  error?: string;
  orderId?: string;
  orderName?: string;
  amount?: number;
};

function summarizeOrderName(names: string[]): string {
  return names.length <= 1 ? (names[0] ?? '주문 상품') : `${names[0]} 외 ${names.length - 1}건`;
}

// 결제창을 띄우기 전 단계. 주문을 바로 만들지 않고, 금액을 확정해 KV에 임시 보관한 뒤
// 결제 승인(confirmPaymentAction)이 성공했을 때만 실제 주문으로 전환한다.
async function createPendingOrderAction(input: CreatePendingOrderInput): Promise<CreatePendingOrderResult> {
  const user = await getSessionUser();
  if (!user) return { error: '로그인이 필요합니다.' };

  if (!input.recipientName.trim() || !input.recipientPhone.trim() || !input.recipientAddress.trim()) {
    return { error: '배송지 정보를 모두 입력해 주세요.' };
  }

  let totalAmount: number;
  let lineItems: { productName: string }[];
  try {
    ({ totalAmount, lineItems } = await priceCheckoutItems(
      input.items,
      user.id,
      input.userCouponId,
      input.mileageToUse
    ));
  } catch (error) {
    return { error: error instanceof Error ? error.message : '주문 처리 중 오류가 발생했습니다.' };
  }

  const orderId = `ord_${crypto.randomUUID().replace(/-/g, '')}`;
  const draft: PendingOrderDraft = {
    userId: user.id,
    recipientName: input.recipientName.trim(),
    recipientPhone: input.recipientPhone.trim(),
    recipientAddress: input.recipientAddress.trim(),
    paymentMethod: input.paymentMethod,
    items: input.items,
    cartItemIds: input.cartItemIds,
    totalAmount,
    userCouponId: input.userCouponId,
    mileageToUse: input.mileageToUse,
  };

  const kv = await getKv();
  await kv.put(`${PENDING_ORDER_KV_PREFIX}${orderId}`, JSON.stringify(draft), {
    expirationTtl: PENDING_ORDER_TTL_SECONDS,
  });

  return {
    orderId,
    orderName: summarizeOrderName(lineItems.map((item) => item.productName)),
    amount: totalAmount,
  };
}

type ConfirmPaymentInput = {
  paymentKey: string;
  orderId: string;
  amount: number;
};

type ConfirmPaymentResult = { error?: string };

// 토스페이먼츠 결제창에서 돌아온 뒤(successUrl) 호출한다. 결제 승인 API가 성공해야만
// 그제서야 실제 주문(orders/order_items)을 만들고 재고를 차감한다.
async function confirmPaymentAction(input: ConfirmPaymentInput): Promise<ConfirmPaymentResult> {
  const user = await getSessionUser();
  if (!user) return { error: '로그인이 필요합니다.' };

  const kv = await getKv();
  const raw = await kv.get(`${PENDING_ORDER_KV_PREFIX}${input.orderId}`);
  if (!raw) return { error: '만료되었거나 이미 처리된 주문입니다. 다시 시도해 주세요.' };

  const draft = JSON.parse(raw) as PendingOrderDraft;
  if (draft.userId !== user.id) return { error: '잘못된 접근입니다.' };
  if (draft.totalAmount !== input.amount) return { error: '결제 금액이 일치하지 않습니다.' };

  const env = await getEnv();
  const secretKey = env.TOSS_SECRET_KEY;
  if (!secretKey) return { error: '결제 서버 설정이 완료되지 않았습니다. 관리자에게 문의해 주세요.' };

  const confirmResponse = await fetch('https://api.tosspayments.com/v1/payments/confirm', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${btoa(`${secretKey}:`)}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      paymentKey: input.paymentKey,
      orderId: input.orderId,
      amount: input.amount,
    }),
  });

  if (!confirmResponse.ok) {
    const body = await confirmResponse.json().catch(() => null);
    return { error: (body as { message?: string } | null)?.message ?? '결제 승인에 실패했습니다.' };
  }

  let orderDbId: number;
  try {
    orderDbId = await createOrder({
      userId: draft.userId,
      recipientName: draft.recipientName,
      recipientPhone: draft.recipientPhone,
      recipientAddress: draft.recipientAddress,
      paymentMethod: draft.paymentMethod,
      paymentKey: input.paymentKey,
      items: draft.items,
      userCouponId: draft.userCouponId,
      mileageToUse: draft.mileageToUse,
    });
  } catch (error) {
    return { error: error instanceof Error ? error.message : '주문 생성 중 오류가 발생했습니다.' };
  }

  await kv.delete(`${PENDING_ORDER_KV_PREFIX}${input.orderId}`);
  if (draft.cartItemIds.length > 0) {
    await removeCartItems(draft.userId, draft.cartItemIds);
  }

  redirect(`/orders/${orderDbId}/complete`);
}

export { confirmPaymentAction, createPendingOrderAction };

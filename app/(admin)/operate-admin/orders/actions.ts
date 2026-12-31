'use server';

import { revalidatePath } from 'next/cache';

import { getEnv } from '@/lib/cloudflare';
import { commitCancelApproval, prepareCancelApproval, rejectCancelRequest, updateOrderStatus } from '@/lib/db/orders';

import { ORDERS_PATH } from '../_components/nav-config';
import type { OrderStatus } from './_components/types';

type ActionResult = { error?: string };

async function updateOrderStatusAction(id: number, status: OrderStatus): Promise<ActionResult> {
  try {
    await updateOrderStatus(id, status);
  } catch (error) {
    return { error: error instanceof Error ? error.message : '상태 변경에 실패했습니다.' };
  }
  revalidatePath(ORDERS_PATH);
  return {};
}

// 고객이 요청한 취소/환불을 승인한다. 실제 토스페이먼츠 결제취소 API가 성공했을 때만
// DB에 반영한다(결제 승인 때와 같은 순서 — 외부 API 먼저, 성공해야 커밋).
async function approveCancelRequestAction(requestId: number): Promise<ActionResult> {
  const preview = await prepareCancelApproval(requestId);

  if (preview.refundAmount <= 0) {
    return { error: '환불할 금액이 없습니다.' };
  }

  const env = await getEnv();
  const secretKey = env.TOSS_SECRET_KEY;
  if (!secretKey) {
    return { error: '결제 서버 설정이 완료되지 않았습니다. 관리자에게 문의해 주세요.' };
  }

  const cancelResponse = await fetch(
    `https://api.tosspayments.com/v1/payments/${preview.paymentKey}/cancel`,
    {
      method: 'POST',
      headers: {
        Authorization: `Basic ${btoa(`${secretKey}:`)}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        cancelReason: '고객 요청에 따른 취소/환불',
        cancelAmount: preview.refundAmount,
      }),
    }
  );

  if (!cancelResponse.ok) {
    const body = await cancelResponse.json().catch(() => null);
    return { error: (body as { message?: string } | null)?.message ?? '결제취소에 실패했습니다.' };
  }

  await commitCancelApproval(preview);
  revalidatePath(ORDERS_PATH);
  revalidatePath('/mypage/orders');
  return {};
}

async function rejectCancelRequestAction(requestId: number, reason: string): Promise<ActionResult> {
  if (!reason.trim()) {
    return { error: '반려 사유를 입력해 주세요.' };
  }
  await rejectCancelRequest(requestId, reason);
  revalidatePath(ORDERS_PATH);
  revalidatePath('/mypage/orders');
  return {};
}

export { approveCancelRequestAction, rejectCancelRequestAction, updateOrderStatusAction };

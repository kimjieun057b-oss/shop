'use server';

import { revalidatePath } from 'next/cache';

import { getSessionUser } from '@/lib/auth/session';
import { requestOrderCancellation, type RequestCancelItemInput } from '@/lib/db/orders';

type ActionResult = { error?: string };

async function requestOrderCancelAction(
  orderId: number,
  items: RequestCancelItemInput[],
  reason: string
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) return { error: '로그인이 필요합니다.' };

  try {
    await requestOrderCancellation(user.id, orderId, items, reason);
  } catch (error) {
    return { error: error instanceof Error ? error.message : '요청 처리 중 오류가 발생했습니다.' };
  }

  revalidatePath(`/mypage/orders/${orderId}`);
  revalidatePath('/mypage/orders');
  return {};
}

export { requestOrderCancelAction };

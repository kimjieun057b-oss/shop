'use server';

import { revalidatePath } from 'next/cache';

import { shipOrder } from '@/lib/db/orders';

import { SHIPPING_PATH } from '../_components/nav-config';

type ShipOrderActionResult = {
  error?: string;
};

async function shipOrderAction(id: number, carrier: string, trackingNumber: string): Promise<ShipOrderActionResult> {
  if (carrier.trim().length === 0) {
    return { error: '택배사를 선택해 주세요.' };
  }
  if (trackingNumber.trim().length === 0) {
    return { error: '운송장번호를 입력해 주세요.' };
  }

  try {
    await shipOrder(id, carrier.trim(), trackingNumber.trim());
  } catch (err) {
    return { error: err instanceof Error ? err.message : '발송 처리 중 오류가 발생했습니다.' };
  }

  revalidatePath(SHIPPING_PATH);
  return {};
}

export { shipOrderAction };

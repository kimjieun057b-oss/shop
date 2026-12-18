'use server';

import { revalidatePath } from 'next/cache';

import { updateOrderStatus } from '@/lib/db/orders';

import { ORDERS_PATH } from '../_components/nav-config';
import type { OrderStatus } from './_components/types';

async function updateOrderStatusAction(id: number, status: OrderStatus): Promise<void> {
  await updateOrderStatus(id, status);
  revalidatePath(ORDERS_PATH);
}

export { updateOrderStatusAction };

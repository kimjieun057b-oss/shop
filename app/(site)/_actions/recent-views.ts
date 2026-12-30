'use server';

import { revalidatePath } from 'next/cache';

import { getSessionUser } from '@/lib/auth/session';
import { clearRecentViews, removeRecentView } from '@/lib/db/recent-views';

async function removeRecentViewAction(productId: number): Promise<void> {
  const user = await getSessionUser();
  if (!user) return;

  await removeRecentView(user.id, productId);
  revalidatePath('/mypage/recent-products');
}

async function clearRecentViewsAction(): Promise<void> {
  const user = await getSessionUser();
  if (!user) return;

  await clearRecentViews(user.id);
  revalidatePath('/mypage/recent-products');
}

export { clearRecentViewsAction, removeRecentViewAction };

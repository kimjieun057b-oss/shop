'use server';

import { revalidatePath } from 'next/cache';

import { getSessionUser } from '@/lib/auth/session';
import { addToWishlist, removeFromWishlistByProduct, removeWishlistItems } from '@/lib/db/wishlist';

type ActionResult = { error?: string };

async function toggleWishlistAction(productId: number, nextWishlisted: boolean): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) return { error: '로그인이 필요합니다.' };

  if (nextWishlisted) {
    await addToWishlist(user.id, productId);
  } else {
    await removeFromWishlistByProduct(user.id, productId);
  }
  revalidatePath('/mypage/wishlist');
  return {};
}

async function removeWishlistItemsAction(ids: number[]): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) return { error: '로그인이 필요합니다.' };

  await removeWishlistItems(user.id, ids);
  revalidatePath('/mypage/wishlist');
  return {};
}

export { removeWishlistItemsAction, toggleWishlistAction };

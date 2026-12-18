'use server';

import { revalidatePath } from 'next/cache';

import { getSessionUser } from '@/lib/auth/session';
import { addToCart, removeCartItem, updateCartItemQuantity } from '@/lib/db/cart';

type ActionResult = { error?: string };

async function addToCartAction(productOptionId: number, quantity: number): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) return { error: '로그인이 필요합니다.' };

  await addToCart(user.id, productOptionId, quantity);
  revalidatePath('/cart');
  return {};
}

async function updateCartItemQuantityAction(cartItemId: number, quantity: number): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) return { error: '로그인이 필요합니다.' };

  await updateCartItemQuantity(user.id, cartItemId, quantity);
  revalidatePath('/cart');
  return {};
}

async function removeCartItemAction(cartItemId: number): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) return { error: '로그인이 필요합니다.' };

  await removeCartItem(user.id, cartItemId);
  revalidatePath('/cart');
  return {};
}

export { addToCartAction, removeCartItemAction, updateCartItemQuantityAction };

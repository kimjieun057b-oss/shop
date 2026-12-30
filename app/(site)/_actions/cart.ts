'use server';

import { revalidatePath } from 'next/cache';

import { getSessionUser } from '@/lib/auth/session';
import {
  addGuestCartItem,
  removeGuestCartItem,
  updateGuestCartItemQuantity,
} from '@/lib/cart/guest-cart';
import { addToCart, removeCartItem, updateCartItemQuantity } from '@/lib/db/cart';

type ActionResult = { error?: string };

async function addToCartAction(productOptionId: number, quantity: number): Promise<ActionResult> {
  const user = await getSessionUser();
  if (user) {
    await addToCart(user.id, productOptionId, quantity);
  } else {
    await addGuestCartItem(productOptionId, quantity);
  }
  revalidatePath('/cart');
  return {};
}

// 비회원 장바구니는 cart_items 행이 없어 itemId로 product_option_id를 그대로 받는다.
async function updateCartItemQuantityAction(itemId: number, quantity: number): Promise<ActionResult> {
  const user = await getSessionUser();
  if (user) {
    await updateCartItemQuantity(user.id, itemId, quantity);
  } else {
    await updateGuestCartItemQuantity(itemId, quantity);
  }
  revalidatePath('/cart');
  return {};
}

async function removeCartItemAction(itemId: number): Promise<ActionResult> {
  const user = await getSessionUser();
  if (user) {
    await removeCartItem(user.id, itemId);
  } else {
    await removeGuestCartItem(itemId);
  }
  revalidatePath('/cart');
  return {};
}

export { addToCartAction, removeCartItemAction, updateCartItemQuantityAction };

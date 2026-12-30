import { cookies } from 'next/headers';

const COOKIE_NAME = 'guest_cart';
const COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30일

type GuestCartEntry = {
  productOptionId: number;
  quantity: number;
};

function parseCookieValue(value: string | undefined): GuestCartEntry[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is GuestCartEntry =>
        typeof entry?.productOptionId === 'number' && typeof entry?.quantity === 'number'
    );
  } catch {
    return [];
  }
}

async function getGuestCart(): Promise<GuestCartEntry[]> {
  const store = await cookies();
  return parseCookieValue(store.get(COOKIE_NAME)?.value);
}

async function saveGuestCart(entries: GuestCartEntry[]): Promise<void> {
  const store = await cookies();
  if (entries.length === 0) {
    store.delete(COOKIE_NAME);
    return;
  }
  store.set(COOKIE_NAME, JSON.stringify(entries), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: COOKIE_MAX_AGE,
    path: '/',
  });
}

async function addGuestCartItem(productOptionId: number, quantity: number): Promise<void> {
  const entries = await getGuestCart();
  const existing = entries.find((entry) => entry.productOptionId === productOptionId);
  if (existing) {
    existing.quantity += quantity;
  } else {
    entries.push({ productOptionId, quantity });
  }
  await saveGuestCart(entries);
}

async function updateGuestCartItemQuantity(productOptionId: number, quantity: number): Promise<void> {
  const entries = await getGuestCart();
  const target = entries.find((entry) => entry.productOptionId === productOptionId);
  if (!target) return;
  target.quantity = quantity;
  await saveGuestCart(entries);
}

async function removeGuestCartItem(productOptionId: number): Promise<void> {
  const entries = await getGuestCart();
  await saveGuestCart(entries.filter((entry) => entry.productOptionId !== productOptionId));
}

async function clearGuestCart(): Promise<void> {
  await saveGuestCart([]);
}

export type { GuestCartEntry };
export {
  addGuestCartItem,
  clearGuestCart,
  getGuestCart,
  removeGuestCartItem,
  updateGuestCartItemQuantity,
};

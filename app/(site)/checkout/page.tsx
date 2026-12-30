import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { getSessionUser } from '@/lib/auth/session';
import { getAddresses } from '@/lib/db/addresses';
import { getCartItemsByIds } from '@/lib/db/cart';
import { getAvailableCouponsForCheckout } from '@/lib/db/coupons';
import { getMileageBalance } from '@/lib/db/mileage';
import { getProductOptionSummary } from '@/lib/db/products';
import { findUserById } from '@/lib/db/users';

import { CheckoutForm } from './_components/CheckoutForm';
import type { CheckoutLineItem } from './_components/types';

export const metadata: Metadata = {
  title: '주문/결제',
};

export const dynamic = 'force-dynamic';

type CheckoutPageProps = {
  searchParams: Promise<{ cartItemIds?: string; optionId?: string; quantity?: string }>;
};

export default async function CheckoutPage({ searchParams }: CheckoutPageProps) {
  const user = await getSessionUser();
  if (!user) {
    redirect('/login');
  }

  const params = await searchParams;
  let items: CheckoutLineItem[] = [];

  if (params.cartItemIds) {
    const ids = params.cartItemIds
      .split(',')
      .map((value) => Number(value))
      .filter((value) => Number.isInteger(value));
    const cartItems = await getCartItemsByIds(user.id, ids);
    items = cartItems.map((item) => ({
      cartItemId: item.id,
      productOptionId: item.productOptionId,
      name: item.name,
      thumbnailUrl: item.thumbnailUrl,
      color: item.color,
      size: item.size,
      unitPrice: item.unitPrice,
      quantity: item.quantity,
      stock: item.stock,
    }));
  } else if (params.optionId) {
    const summary = await getProductOptionSummary(Number(params.optionId));
    if (summary) {
      const quantity = Math.max(1, Math.min(summary.stock, Number(params.quantity) || 1));
      items = [
        {
          productOptionId: summary.productOptionId,
          name: summary.name,
          thumbnailUrl: summary.thumbnailUrl,
          color: summary.color,
          size: summary.size,
          unitPrice: summary.unitPrice,
          quantity,
          stock: summary.stock,
        },
      ];
    }
  }

  if (items.length === 0) {
    redirect('/cart');
  }

  const [me, addresses, coupons, mileageBalance] = await Promise.all([
    findUserById(user.id),
    getAddresses(user.id),
    getAvailableCouponsForCheckout(user.id),
    getMileageBalance(user.id),
  ]);

  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12">
      <h1 className="mb-8 text-xl font-semibold tracking-tight text-neutral-900 sm:text-2xl">
        주문/결제
      </h1>
      <CheckoutForm
        items={items}
        defaultName={me?.name ?? user.name}
        defaultPhone={me?.phone ?? ''}
        defaultEmail={me?.email ?? user.email}
        addresses={addresses}
        coupons={coupons}
        mileageBalance={mileageBalance}
        customerKey={`user_${user.id}`}
      />
    </main>
  );
}

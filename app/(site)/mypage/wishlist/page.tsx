import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { getSessionUser } from '@/lib/auth/session';
import { getVisibleProducts } from '@/lib/db/products';

import { WishlistClient } from './_components/WishlistClient';

export const metadata: Metadata = {
  title: '위시리스트',
};

export const dynamic = 'force-dynamic';

export default async function WishlistPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect('/login');
  }

  // 위시리스트(찜) 기능은 아직 DB 테이블이 없어, 레이아웃 작업을 위해 실제 상품 몇 개를 그대로 보여준다.
  const products = await getVisibleProducts({ limit: 4 });

  return (
    <div>
      <h1 className="mb-6 text-xl font-semibold tracking-tight text-neutral-900 sm:text-2xl">
        위시리스트
      </h1>
      <WishlistClient
        items={products.map((product) => ({
          id: product.id,
          name: product.name,
          thumbnailUrl: product.thumbnailUrl,
          price: product.price,
          discountPrice: product.discountPrice,
        }))}
      />
    </div>
  );
}

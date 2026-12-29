import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { getSessionUser } from '@/lib/auth/session';
import { getVisibleProducts } from '@/lib/db/products';

import { ProductCard } from '../../_components/ProductCard';

export const metadata: Metadata = {
  title: '최근 본 상품',
};

export const dynamic = 'force-dynamic';

export default async function RecentProductsPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect('/login');
  }

  // 최근 본 상품 추적 기능은 아직 DB 연동 전이라, 레이아웃 작업을 위해 실제 상품 몇 개를 그대로 보여준다.
  const products = await getVisibleProducts({ limit: 8 });

  return (
    <div>
      <h1 className="mb-6 text-xl font-semibold tracking-tight text-neutral-900 sm:text-2xl">
        최근 본 상품
      </h1>

      {products.length === 0 ? (
        <p className="py-24 text-center text-sm text-neutral-500">최근 본 상품이 없습니다.</p>
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              id={product.id}
              name={product.name}
              thumbnailUrl={product.thumbnailUrl}
              price={product.price}
              discountPrice={product.discountPrice}
              isNew={product.isNew}
              isBest={product.isBest}
            />
          ))}
        </div>
      )}
    </div>
  );
}

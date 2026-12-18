import type { Metadata } from 'next';

import { getCategories } from '@/lib/db/categories';
import { getProducts } from '@/lib/db/products';

import { ProductsPageClient } from './_components/ProductsPageClient';
import type { CategoryOption } from './_components/types';

export const metadata: Metadata = {
  title: '스토어 관리자 · 상품관리',
};

export const dynamic = 'force-dynamic';

export default async function ProductsPage() {
  const products = await getProducts();

  // 카테고리관리(/operate-admin/products/categories)에서 등록한 카테고리 기준.
  // 숨김 처리된 카테고리도 기존 상품을 필터링할 수 있어야 하므로 전체를 노출 순서로 보여준다.
  const allCategories = await getCategories();
  const categories: CategoryOption[] = allCategories.map((category) => ({
    id: category.id,
    name: category.name,
  }));

  return <ProductsPageClient products={products} categories={categories} />;
}

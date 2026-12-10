import type { Metadata } from 'next';

import productsData from '@/data/products.json';

import { ProductForm } from '../_components/ProductForm';
import type { CategoryOption } from '../_components/types';

export const metadata: Metadata = {
  title: '스토어 관리자 · 상품 등록',
};

export default function ProductNewPage() {
  const categories: CategoryOption[] = Array.from(
    new Map(productsData.map((product) => [product.categoryId, product.categoryName])).entries()
  )
    .sort(([a], [b]) => a - b)
    .map(([id, name]) => ({ id, name }));

  return <ProductForm categories={categories} />;
}

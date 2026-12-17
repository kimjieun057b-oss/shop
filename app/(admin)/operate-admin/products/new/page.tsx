import type { Metadata } from 'next';

import categoriesData from '@/data/categories.json';

import { ProductForm } from '../_components/ProductForm';
import type { CategoryOption } from '../_components/types';

export const metadata: Metadata = {
  title: '스토어 관리자 · 상품 등록',
};

export default function ProductNewPage() {
  // 신규 등록 시에는 카테고리관리에서 '사용' 상태인 카테고리만 선택지로 노출한다.
  const categories: CategoryOption[] = categoriesData
    .filter((category) => category.status === '사용')
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((category) => ({ id: category.id, name: category.name }));

  return <ProductForm mode="create" categories={categories} />;
}

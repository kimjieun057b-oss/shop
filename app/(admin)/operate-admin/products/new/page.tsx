import type { Metadata } from 'next';

import { getCategoryOptions } from '@/lib/db/categories';

import { ProductForm } from '../_components/ProductForm';

export const metadata: Metadata = {
  title: '스토어 관리자 · 상품 등록',
};

export const dynamic = 'force-dynamic';

export default async function ProductNewPage() {
  // 신규 등록 시에는 카테고리관리에서 '사용' 상태인 카테고리만 선택지로 노출한다.
  const categories = await getCategoryOptions();

  return <ProductForm mode="create" categories={categories} />;
}

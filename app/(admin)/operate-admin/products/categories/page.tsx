import type { Metadata } from 'next';

import { getCategories } from '@/lib/db/categories';

import { CategoriesPageClient } from './_components/CategoriesPageClient';

export const metadata: Metadata = {
  title: '스토어 관리자 · 카테고리 관리',
};

export const dynamic = 'force-dynamic';

export default async function ProductCategoriesPage() {
  const categories = await getCategories();

  return <CategoriesPageClient categories={categories} />;
}

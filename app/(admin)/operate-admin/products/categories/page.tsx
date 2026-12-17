import type { Metadata } from 'next';

import categoriesData from '@/data/categories.json';
import productsData from '@/data/products.json';

import { CategoriesPageClient } from './_components/CategoriesPageClient';
import type { CategoryListItem, CategoryStatus } from './_components/types';

export const metadata: Metadata = {
  title: '스토어 관리자 · 카테고리 관리',
};

export default function ProductCategoriesPage() {
  const categories: CategoryListItem[] = categoriesData
    .map((category) => ({
      id: category.id,
      name: category.name,
      sortOrder: category.sortOrder,
      status: category.status as CategoryStatus,
      productCount: productsData.filter((product) => product.categoryId === category.id).length,
    }))
    .sort((a, b) => a.sortOrder - b.sortOrder);

  return <CategoriesPageClient categories={categories} />;
}

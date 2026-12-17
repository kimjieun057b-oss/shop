import type { Metadata } from 'next';

import categoriesData from '@/data/categories.json';
import productsData from '@/data/products.json';

import { ProductsPageClient } from './_components/ProductsPageClient';
import type {
  CategoryOption,
  ProductGender,
  ProductListItem,
  ProductStatus,
} from './_components/types';

export const metadata: Metadata = {
  title: '스토어 관리자 · 상품관리',
};

export default function ProductsPage() {
  const products: ProductListItem[] = productsData.map((product) => ({
    id: product.id,
    sku: product.sku,
    name: product.name,
    brand: product.brand, // INDUSTRY-SPECIFIC
    gender: product.gender as ProductGender, // INDUSTRY-SPECIFIC
    categoryId: product.categoryId,
    categoryName: product.categoryName,
    price: product.price,
    discountPrice: product.discountPrice,
    discountRate: product.discountRate,
    status: product.status as ProductStatus,
    isNew: product.isNew, // INDUSTRY-SPECIFIC
    isBest: product.isBest, // INDUSTRY-SPECIFIC
    thumbnailUrl: product.thumbnailUrl,
    createdAt: product.createdAt,
    // INDUSTRY-SPECIFIC: color/size 2축 옵션 구조 기준 재고 합산. 1축 옵션 업종이면 집계 로직 변경 필요.
    stock: product.options.reduce((sum, option) => sum + option.stock, 0),
    optionCount: product.options.length,
  }));

  // 카테고리관리(/operate-admin/products/categories)에서 등록한 카테고리 기준.
  // 숨김 처리된 카테고리도 기존 상품을 필터링할 수 있어야 하므로 전체를 노출 순서로 보여준다.
  const categories: CategoryOption[] = [...categoriesData]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((category) => ({ id: category.id, name: category.name }));

  return <ProductsPageClient products={products} categories={categories} />;
}

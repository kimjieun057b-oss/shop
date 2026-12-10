import type { Metadata } from 'next';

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

  const categories: CategoryOption[] = Array.from(
    new Map(
      products.map((product) => [product.categoryId, product.categoryName])
    ).entries()
  )
    .sort(([a], [b]) => a - b)
    .map(([id, name]) => ({ id, name }));

  return <ProductsPageClient products={products} categories={categories} />;
}

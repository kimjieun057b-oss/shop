import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import categoriesData from '@/data/categories.json';
import productsData from '@/data/products.json';

import { ProductForm } from '../../_components/ProductForm';
import type { CategoryOption, ProductFormValues, ProductGender, ProductStatus } from '../../_components/types';

export const metadata: Metadata = {
  title: '스토어 관리자 · 상품 수정',
};

type ProductEditPageProps = {
  params: Promise<{ id: string }>;
};

export default async function ProductEditPage({ params }: ProductEditPageProps) {
  const { id } = await params;
  const product = productsData.find((item) => item.id === Number(id));

  if (!product) {
    notFound();
  }

  // 수정 화면에서는 '사용' 카테고리에 더해, 현재 상품에 지정된 카테고리가 숨김 처리됐더라도
  // 선택지에서 사라지지 않도록 포함한다.
  const categories: CategoryOption[] = categoriesData
    .filter((category) => category.status === '사용' || category.id === product.categoryId)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((category) => ({ id: category.id, name: category.name }));

  const initialValues: ProductFormValues = {
    name: product.name,
    sku: product.sku,
    brand: product.brand,
    gender: product.gender as ProductGender,
    categoryId: product.categoryId,
    description: product.description,
    material: product.material,
    price: String(product.price),
    discountPrice: product.discountPrice != null ? String(product.discountPrice) : '',
    discountRate: product.discountRate ? String(product.discountRate) : '',
    status: product.status as ProductStatus,
    isNew: product.isNew,
    isBest: product.isBest,
    thumbnailFileName: '',
    thumbnailPreviewUrl: product.thumbnailUrl,
    options: product.options.map((option) => ({
      draftId: option.id,
      color: option.color,
      size: String(option.size),
      stock: String(option.stock),
      additionalPrice: String(option.additionalPrice),
    })),
  };

  return <ProductForm mode="edit" categories={categories} initialValues={initialValues} />;
}

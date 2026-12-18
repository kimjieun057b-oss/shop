import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { getCategoryOptions } from '@/lib/db/categories';
import { getProductById } from '@/lib/db/products';

import { ProductForm } from '../../_components/ProductForm';
import type { ProductFormValues } from '../../_components/types';

export const metadata: Metadata = {
  title: '스토어 관리자 · 상품 수정',
};

export const dynamic = 'force-dynamic';

type ProductEditPageProps = {
  params: Promise<{ id: string }>;
};

export default async function ProductEditPage({ params }: ProductEditPageProps) {
  const { id } = await params;
  const product = await getProductById(Number(id));

  if (!product) {
    notFound();
  }

  // 수정 화면에서는 '사용' 카테고리에 더해, 현재 상품에 지정된 카테고리가 숨김 처리됐더라도
  // 선택지에서 사라지지 않도록 포함한다.
  const categories = await getCategoryOptions(product.categoryId);

  const initialValues: ProductFormValues = {
    name: product.name,
    sku: product.sku,
    brand: product.brand,
    gender: product.gender,
    categoryId: product.categoryId,
    description: product.description,
    material: product.material,
    price: String(product.price),
    discountPrice: product.discountPrice != null ? String(product.discountPrice) : '',
    discountRate: product.discountRate ? String(product.discountRate) : '',
    status: product.status,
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

  return <ProductForm mode="edit" productId={product.id} categories={categories} initialValues={initialValues} />;
}

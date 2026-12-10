import type { ProductGender, ProductStatus } from './types';

// INDUSTRY-SPECIFIC: 신발/의류 쇼핑몰 전용 라벨. 목록(ProductsPageClient)과 등록 폼(ProductForm)에서
// 함께 쓴다.
export const GENDER_LABEL: Record<ProductGender, string> = {
  women: '여성',
  men: '남성',
  unisex: '공용',
  kids: '키즈',
};

export const STATUS_LABEL: Record<ProductStatus, string> = {
  진열: '진열중',
  숨김: '숨김',
};

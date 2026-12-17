// INDUSTRY-SPECIFIC: 신발/의류 쇼핑몰 전용 타입. 다른 업종으로 교체 시 이 타입도 함께 바뀜.
export type ProductGender = 'women' | 'men' | 'unisex' | 'kids';
export type ProductStatus = '진열' | '숨김';

export type ProductListItem = {
  id: number;
  sku: string;
  name: string;
  brand: string; // INDUSTRY-SPECIFIC: 업종에 따라 브랜드 개념이 없거나 다른 필드(예: 도서의 author)로 대체될 수 있음
  gender: ProductGender; // INDUSTRY-SPECIFIC: 신발/의류 전용 필드. 다른 업종에는 보통 없음
  categoryId: number;
  categoryName: string;
  price: number;
  discountPrice: number | null;
  discountRate: number;
  status: ProductStatus;
  isNew: boolean; // INDUSTRY-SPECIFIC: 업종별로 쓰는 마케팅 플래그 구성이 달라질 수 있음
  isBest: boolean; // INDUSTRY-SPECIFIC: 업종별로 쓰는 마케팅 플래그 구성이 달라질 수 있음
  thumbnailUrl: string;
  createdAt: string;
  stock: number; // INDUSTRY-SPECIFIC: color/size 2축 옵션 구조 기준 재고 합산(1축 옵션 업종이면 집계 로직 변경 필요)
  optionCount: number;
};

export type CategoryOption = {
  id: number;
  name: string;
};

// 상품 등록 폼 전용 입력값. 등록 단계에서는 숫자 필드도 입력 중 빈 문자열을 허용해야 하므로
// string으로 들고 있다가 제출 시 변환한다.
export type ProductOptionDraft = {
  draftId: string;
  color: string; // INDUSTRY-SPECIFIC: 색상/사이즈 2축 옵션 구조. 다른 업종은 옵션 축 구성이 달라질 수 있음
  size: string;
  stock: string;
  additionalPrice: string;
};

export type ProductFormValues = {
  name: string;
  sku: string;
  brand: string;
  gender: ProductGender | '';
  categoryId: number | '';
  description: string;
  material: string;
  price: string;
  discountPrice: string;
  discountRate: string;
  status: ProductStatus;
  isNew: boolean;
  isBest: boolean;
  thumbnailFileName: string;
  // 수정 화면 진입 시 기존 등록 이미지를 보여주기 위한 값. 새 파일을 올리면 thumbnailFileName이 채워지며 우선 표시된다.
  thumbnailPreviewUrl?: string;
  options: ProductOptionDraft[];
};

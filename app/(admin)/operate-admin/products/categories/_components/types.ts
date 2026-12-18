export type CategoryStatus = '사용' | '숨김';

export type CategoryListItem = {
  id: number;
  name: string;
  sortOrder: number;
  status: CategoryStatus;
  // products 테이블에서 category_id로 집계한 값이라 저장 데이터가 아닌 파생값.
  productCount: number;
};

export type CategoryFormValues = {
  name: string;
  sortOrder: string;
  status: CategoryStatus;
};

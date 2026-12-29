// 아직 DB 연동 전인 마이페이지 화면(쿠폰/적립금)의 레이아웃 작업용 목업 데이터.
// 실제 발급/적립 기능이 들어오면 lib/db 아래 쿼리로 교체한다.

export type MockCoupon = {
  id: number;
  title: string;
  discountLabel: string;
  discountUnit: '%' | '원';
  condition: string;
  status: 'available' | 'used';
  note: string;
};

export const MOCK_COUPONS: MockCoupon[] = [
  {
    id: 1,
    title: '전 상품 10% 할인 쿠폰',
    discountLabel: '10',
    discountUnit: '%',
    condition: '5만원 이상 구매 시 사용 가능',
    status: 'available',
    note: '2027.01.31까지',
  },
  {
    id: 2,
    title: '신규회원 웰컴 쿠폰',
    discountLabel: '3,000',
    discountUnit: '원',
    condition: '전 상품 / 최소주문금액 없음',
    status: 'available',
    note: '2027.02.15까지',
  },
  {
    id: 3,
    title: '생일축하 쿠폰',
    discountLabel: '5,000',
    discountUnit: '원',
    condition: '3만원 이상 구매 시 사용 가능',
    status: 'used',
    note: '사용완료 2026.11.03',
  },
];

export type MockMileageHistory = {
  id: number;
  date: string;
  label: string;
  amount: number;
  balance: number;
};

export const MOCK_MILEAGE_BALANCE = 12_500;

export const MOCK_MILEAGE_HISTORY: MockMileageHistory[] = [
  { id: 1, date: '2026.12.20', label: '상품후기 작성 적립 (포토리뷰)', amount: 1500, balance: 12_500 },
  { id: 2, date: '2026.12.15', label: '주문 결제 시 사용', amount: -5000, balance: 11_000 },
  { id: 3, date: '2026.12.01', label: '주문 확정 적립 (구매금액의 1%)', amount: 590, balance: 16_000 },
  { id: 4, date: '2026.11.20', label: '신규회원 가입 축하 적립금', amount: 3000, balance: 15_410 },
];

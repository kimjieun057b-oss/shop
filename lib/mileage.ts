// 적립금 계산 순수 함수. DB/서버 전용 API를 쓰지 않아 서버(lib/db/mileage.ts)와
// 클라이언트(체크아웃 화면의 예상 적립액 표시) 양쪽에서 그대로 import해 쓸 수 있다.

// 실 결제금액(쿠폰 할인·적립금 사용을 모두 제외한 금액) 기준으로 적립액을 계산한다.
// earnRate는 %(정수) 단위다.
function calcMileageEarn(paidAmount: number, earnRate: number): number {
  if (paidAmount <= 0 || earnRate <= 0) return 0;
  return Math.floor((paidAmount * earnRate) / 100);
}

// 체크아웃에서 사용 가능한 최대 적립금(보유 잔액과, 쿠폰 할인 적용 후 남은 결제금액 중 작은 값).
function calcMaxUsableMileage(balance: number, amountAfterCoupon: number): number {
  return Math.max(0, Math.min(balance, amountAfterCoupon));
}

export { calcMaxUsableMileage, calcMileageEarn };

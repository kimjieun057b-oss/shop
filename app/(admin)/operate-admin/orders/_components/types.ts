export type OrderStatus = '결제완료' | '배송준비' | '배송중' | '배송완료' | '취소요청' | '환불완료';

export type OrderItem = {
  id: number;
  productId: number;
  productOptionId: number | null;
  name: string;
  option: string;
  quantity: number;
  cancelledQuantity: number;
  price: number;
  thumbnailUrl: string | null;
};

export type CancelRequestStatus = '요청' | '승인' | '반려';

export type CancelRequestItem = {
  orderItemId: number;
  name: string;
  option: string;
  quantity: number;
  price: number;
};

export type CancelRequest = {
  id: number;
  status: CancelRequestStatus;
  reason: string;
  refundAmount: number;
  rejectReason: string;
  createdAt: string;
  resolvedAt: string | null;
  items: CancelRequestItem[];
};

export type OrderRow = {
  id: number;
  no: string;
  name: string;
  phone: string;
  date: string;
  product: string;
  amount: string;
  status: OrderStatus;
  paymentMethod: string;
  refundedAmount: number;
  recipient: {
    name: string;
    phone: string;
    address: string;
  };
  items: OrderItem[];
  // status가 '취소요청'일 때만 값이 있는, 처리 대기 중인 요청.
  activeCancelRequest: CancelRequest | null;
};

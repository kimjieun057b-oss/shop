export type OrderStatus = '결제완료' | '배송준비' | '배송중' | '배송완료' | '취소요청' | '환불완료';

export type OrderItem = {
  productId: number;
  name: string;
  option: string;
  quantity: number;
  price: number;
  thumbnailUrl: string | null;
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
  recipient: {
    name: string;
    phone: string;
    address: string;
  };
  items: OrderItem[];
};

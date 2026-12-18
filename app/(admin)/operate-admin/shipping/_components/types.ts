export type ShipStatus = '배송준비' | '배송중' | '배송완료';

export type ShippingRow = {
  id: number;
  no: string;
  name: string;
  date: string;
  carrier: string;
  tracking: string;
  status: ShipStatus;
  product: string;
};

// docs/PRD.md 6장 CSInquiry(id, user_id, order_id, type, content, status, admin_reply) 기준 타입.
export type CSInquiryType = '상품문의' | '배송문의' | '교환' | '환불' | '기타';
export type CSInquiryStatus = '답변대기' | '답변완료';

export type CSInquiryListItem = {
  id: number;
  memberName: string;
  memberEmail: string;
  orderNo: string | null;
  type: CSInquiryType;
  title: string;
  content: string;
  status: CSInquiryStatus;
  createdAt: string;
  adminReply: string | null;
  repliedAt: string | null;
};

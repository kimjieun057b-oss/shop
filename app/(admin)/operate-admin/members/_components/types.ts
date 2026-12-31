// docs/PRD.md 5.6절 회원관리 + 5.7절 데이터 모델(User/Address) 기준 타입.
// password_hash 등 민감 필드는 관리자 목록 화면에 노출하지 않는다.
export type MemberStatus = '정상' | '정지' | '탈퇴';

export type MemberAddress = {
  recipient: string;
  phone: string;
  address: string;
};

export type MemberListItem = {
  id: number;
  email: string;
  name: string;
  phone: string;
  status: MemberStatus;
  statusReason: string | null;
  createdAt: string;
  lastLoginAt: string;
  orderCount: number;
  totalSpent: number;
  defaultAddress: MemberAddress | null;
};

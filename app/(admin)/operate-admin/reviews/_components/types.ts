// docs/PRD.md 12장 Phase 2 후보였던 상품 리뷰/평점 기능의 관리자 화면 타입.
// status는 관리자가 신고/부적절한 리뷰를 숨길 때 쓰는 노출 스위치다(삭제 아님).
export type ReviewStatus = '노출' | '숨김';

export type AdminReviewListItem = {
  id: number;
  productId: number;
  productName: string;
  productThumbnailUrl: string;
  memberName: string;
  memberEmail: string;
  rating: number;
  content: string;
  images: string[];
  status: ReviewStatus;
  adminReply: string | null;
  repliedAt: string | null;
  createdAt: string;
};

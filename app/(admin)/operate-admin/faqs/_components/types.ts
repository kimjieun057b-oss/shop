// docs/PRD.md 5.8절 데이터 모델(Notice)과 동일한 구조로 둔 FAQ(문의게시판) 타입.
// FAQ: id, title, content, is_pinned, created_at → camelCase로 매핑, updatedAt은 수정일 표기용으로 추가.
export type FaqListItem = {
  id: number;
  title: string;
  content: string;
  isPinned: boolean;
  createdAt: string;
  updatedAt: string;
};

export type FaqFormValues = {
  title: string;
  content: string;
  isPinned: boolean;
};

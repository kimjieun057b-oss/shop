// docs/PRD.md 5.7절 콘텐츠 페이지 + 5.8절 데이터 모델(Notice) 기준 타입.
// Notice: id, title, content, is_pinned, created_at → camelCase로 매핑, updatedAt은 수정일 표기용으로 추가.
export type NoticeListItem = {
  id: number;
  title: string;
  content: string;
  isPinned: boolean;
  createdAt: string;
  updatedAt: string;
};

export type NoticeFormValues = {
  title: string;
  content: string;
  isPinned: boolean;
};

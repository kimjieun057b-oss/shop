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

// docs/PRD.md 5.7/5.8절: 개인정보처리방침·이용약관은 공지사항과 달리 등록/삭제가 없는
// 단일 문서 2건(privacy/terms)이다. 공지사항 리스트와 데이터 구조가 달라 별도 타입으로 둔다.
// 실제 연동 시 이 본문이 쇼핑몰 푸터의 약관·정책 페이지에 그대로 노출되는 단일 소스다.
export type PolicyDocumentId = 'privacy' | 'terms';

export type PolicyDocument = {
  id: PolicyDocumentId;
  title: string;
  effectiveDate: string;
  content: string;
  updatedAt: string;
};

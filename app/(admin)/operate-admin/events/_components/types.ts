// 이벤트관리: 쇼핑몰에 노출되는 이벤트 게시물을 등록·수정·삭제한다.
// 진행상태(진행중/진행예정/종료)는 기간을 기준으로 화면에서 계산하고,
// isVisible은 기간과 무관하게 관리자가 직접 노출을 켜고 끄는 별도 토글이다.
export type EventListItem = {
  id: number;
  title: string;
  thumbnailFileName: string;
  content: string;
  startDate: string;
  endDate: string;
  isVisible: boolean;
  createdAt: string;
  updatedAt: string;
};

export type EventFormValues = {
  title: string;
  thumbnailFileName: string;
  // 수정 화면 진입 시 기존 등록 이미지를 보여주기 위한 값. 새 파일을 올리면 thumbnailFileName이 채워지며 우선 표시된다.
  thumbnailPreviewUrl?: string;
  content: string;
  startDate: string;
  endDate: string;
  isVisible: boolean;
};

export type EventProgress = '진행중' | '진행예정' | '종료';

// 팝업관리: 쇼핑몰 접속 시 노출되는 레이어 팝업을 등록·수정·삭제한다.
// 상태(노출중/노출예정/노출종료/중지)는 노출기간과 isActive를 기준으로 화면에서 계산한다.
export type PopupListItem = {
  id: number;
  title: string;
  imageFileName: string;
  linkUrl: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
};

export type PopupFormValues = {
  title: string;
  imageFileName: string;
  linkUrl: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
  sortOrder: string;
};

export type PopupStatus = '노출중' | '노출예정' | '노출종료' | '중지';

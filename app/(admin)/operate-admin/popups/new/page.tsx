import type { Metadata } from 'next';

import { PopupForm } from '../_components/PopupForm';

export const metadata: Metadata = {
  title: '스토어 관리자 · 팝업 등록',
};

export default function PopupNewPage() {
  return <PopupForm mode="create" />;
}

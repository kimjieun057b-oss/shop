import type { Metadata } from 'next';

import { FaqForm } from '../_components/FaqForm';

export const metadata: Metadata = {
  title: '스토어 관리자 · FAQ 등록',
};

export default function FaqNewPage() {
  return <FaqForm mode="create" />;
}

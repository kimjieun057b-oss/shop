import type { Metadata } from 'next';

import csInquiriesData from '@/data/cs-inquiries.json';

import { CsPageClient } from './_components/CsPageClient';
import type { CSInquiryListItem, CSInquiryStatus, CSInquiryType } from './_components/types';

export const metadata: Metadata = {
  title: '스토어 관리자 · CS관리',
};

export default function CsPage() {
  const inquiries: CSInquiryListItem[] = csInquiriesData.map((inquiry) => ({
    ...inquiry,
    type: inquiry.type as CSInquiryType,
    status: inquiry.status as CSInquiryStatus,
  }));

  return <CsPageClient inquiries={inquiries} />;
}

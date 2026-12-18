import type { Metadata } from 'next';

import { getMembersForAdmin } from '@/lib/db/members';

import { MembersPageClient } from './_components/MembersPageClient';

export const metadata: Metadata = {
  title: '스토어 관리자 · 회원관리',
};

export const dynamic = 'force-dynamic';

export default async function MembersPage() {
  const members = await getMembersForAdmin();

  return <MembersPageClient members={members} />;
}

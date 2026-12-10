import type { Metadata } from 'next';

import membersData from '@/data/members.json';

import { MembersPageClient } from './_components/MembersPageClient';
import type { MemberListItem, MemberStatus } from './_components/types';

export const metadata: Metadata = {
  title: '스토어 관리자 · 회원관리',
};

export default function MembersPage() {
  const members: MemberListItem[] = membersData.map((member) => ({
    ...member,
    status: member.status as MemberStatus,
  }));

  return <MembersPageClient members={members} />;
}

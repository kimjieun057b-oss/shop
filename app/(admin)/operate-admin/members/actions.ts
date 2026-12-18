'use server';

import { revalidatePath } from 'next/cache';

import { updateUserStatus } from '@/lib/db/users';

import { MEMBERS_PATH } from '../_components/nav-config';
import type { MemberStatus } from './_components/types';

async function updateMemberStatusAction(id: number, status: MemberStatus): Promise<void> {
  await updateUserStatus(id, status);
  revalidatePath(MEMBERS_PATH);
}

export { updateMemberStatusAction };

'use server';

import { revalidatePath } from 'next/cache';

import { createNotice, deleteNotice, setNoticePinned, updateNotice } from '@/lib/db/notices';

import { NOTICES_PATH } from '../_components/nav-config';
import type { NoticeFormValues } from './_components/types';

async function createNoticeAction(values: NoticeFormValues): Promise<void> {
  await createNotice(values);
  revalidatePath(NOTICES_PATH);
}

async function updateNoticeAction(id: number, values: NoticeFormValues): Promise<void> {
  await updateNotice(id, values);
  revalidatePath(NOTICES_PATH);
}

async function deleteNoticeAction(id: number): Promise<void> {
  await deleteNotice(id);
  revalidatePath(NOTICES_PATH);
}

async function setNoticePinnedAction(id: number, isPinned: boolean): Promise<void> {
  await setNoticePinned(id, isPinned);
  revalidatePath(NOTICES_PATH);
}

export { createNoticeAction, deleteNoticeAction, setNoticePinnedAction, updateNoticeAction };

'use server';

import { revalidatePath } from 'next/cache';

import { createFaq, deleteFaq, setFaqPinned, updateFaq } from '@/lib/db/faqs';

import { FAQS_PATH } from '../_components/nav-config';
import type { FaqFormValues } from './_components/types';

async function createFaqAction(values: FaqFormValues): Promise<void> {
  await createFaq(values);
  revalidatePath(FAQS_PATH);
}

async function updateFaqAction(id: number, values: FaqFormValues): Promise<void> {
  await updateFaq(id, values);
  revalidatePath(FAQS_PATH);
}

async function deleteFaqAction(id: number): Promise<void> {
  await deleteFaq(id);
  revalidatePath(FAQS_PATH);
}

async function setFaqPinnedAction(id: number, isPinned: boolean): Promise<void> {
  await setFaqPinned(id, isPinned);
  revalidatePath(FAQS_PATH);
}

export { createFaqAction, deleteFaqAction, setFaqPinnedAction, updateFaqAction };

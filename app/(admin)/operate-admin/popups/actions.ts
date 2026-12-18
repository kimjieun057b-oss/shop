'use server';

import { revalidatePath } from 'next/cache';

import { createPopup, deletePopup, setPopupActive, updatePopup } from '@/lib/db/popups';

import { POPUPS_PATH } from '../_components/nav-config';
import type { PopupFormValues } from './_components/types';

async function createPopupAction(values: PopupFormValues): Promise<void> {
  await createPopup(values);
  revalidatePath(POPUPS_PATH);
}

async function updatePopupAction(id: number, values: PopupFormValues): Promise<void> {
  await updatePopup(id, values);
  revalidatePath(POPUPS_PATH);
}

async function deletePopupAction(id: number): Promise<void> {
  await deletePopup(id);
  revalidatePath(POPUPS_PATH);
}

async function setPopupActiveAction(id: number, isActive: boolean): Promise<void> {
  await setPopupActive(id, isActive);
  revalidatePath(POPUPS_PATH);
}

export { createPopupAction, deletePopupAction, setPopupActiveAction, updatePopupAction };

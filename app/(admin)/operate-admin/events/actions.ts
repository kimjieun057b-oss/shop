'use server';

import { revalidatePath } from 'next/cache';

import { createEvent, deleteEvent, setEventVisible, updateEvent } from '@/lib/db/events';
import { uploadImage } from '@/lib/storage/images';

import { EVENTS_PATH } from '../_components/nav-config';
import type { EventFormValues } from './_components/types';

async function createEventAction(values: EventFormValues, thumbnailFile?: File | null): Promise<void> {
  const thumbnailUrl = thumbnailFile ? await uploadImage(thumbnailFile, 'events') : '';
  await createEvent(values, thumbnailUrl);
  revalidatePath(EVENTS_PATH);
}

async function updateEventAction(
  id: number,
  values: EventFormValues,
  thumbnailFile?: File | null
): Promise<void> {
  const thumbnailUrl = thumbnailFile ? await uploadImage(thumbnailFile, 'events') : '';
  await updateEvent(id, values, thumbnailUrl);
  revalidatePath(EVENTS_PATH);
}

async function deleteEventAction(id: number): Promise<void> {
  await deleteEvent(id);
  revalidatePath(EVENTS_PATH);
}

async function setEventVisibleAction(id: number, isVisible: boolean): Promise<void> {
  await setEventVisible(id, isVisible);
  revalidatePath(EVENTS_PATH);
}

export { createEventAction, deleteEventAction, setEventVisibleAction, updateEventAction };

'use server';

import { revalidatePath } from 'next/cache';

import { createEvent, deleteEvent, setEventVisible, updateEvent } from '@/lib/db/events';

import { EVENTS_PATH } from '../_components/nav-config';
import type { EventFormValues } from './_components/types';

async function createEventAction(values: EventFormValues): Promise<void> {
  await createEvent(values);
  revalidatePath(EVENTS_PATH);
}

async function updateEventAction(id: number, values: EventFormValues): Promise<void> {
  await updateEvent(id, values);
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

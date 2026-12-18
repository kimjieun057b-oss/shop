'use server';

import { revalidatePath } from 'next/cache';

import { createCategory, deleteCategory, setCategoryStatus, updateCategory } from '@/lib/db/categories';

import { PRODUCTS_PATH } from '../../_components/nav-config';
import type { CategoryFormValues, CategoryStatus } from './_components/types';

const CATEGORIES_PATH = `${PRODUCTS_PATH}/categories`;

async function createCategoryAction(values: CategoryFormValues): Promise<number> {
  const id = await createCategory(values);
  revalidatePath(CATEGORIES_PATH);
  revalidatePath(`${PRODUCTS_PATH}/new`);
  return id;
}

async function updateCategoryAction(id: number, values: CategoryFormValues): Promise<void> {
  await updateCategory(id, values);
  revalidatePath(CATEGORIES_PATH);
  revalidatePath(PRODUCTS_PATH);
}

async function setCategoryStatusAction(id: number, status: CategoryStatus): Promise<void> {
  await setCategoryStatus(id, status);
  revalidatePath(CATEGORIES_PATH);
  revalidatePath(PRODUCTS_PATH);
}

async function deleteCategoryAction(id: number): Promise<void> {
  await deleteCategory(id);
  revalidatePath(CATEGORIES_PATH);
}

export { createCategoryAction, deleteCategoryAction, setCategoryStatusAction, updateCategoryAction };

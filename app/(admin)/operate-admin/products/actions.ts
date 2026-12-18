'use server';

import { revalidatePath } from 'next/cache';

import { createProduct, updateProduct } from '@/lib/db/products';

import { PRODUCTS_PATH } from '../_components/nav-config';
import type { ProductFormValues } from './_components/types';

async function createProductAction(values: ProductFormValues): Promise<void> {
  await createProduct(values);
  revalidatePath(PRODUCTS_PATH);
}

async function updateProductAction(id: number, values: ProductFormValues): Promise<void> {
  await updateProduct(id, values);
  revalidatePath(PRODUCTS_PATH);
  revalidatePath(`${PRODUCTS_PATH}/${id}/edit`);
  revalidatePath(`/products/${id}`);
}

export { createProductAction, updateProductAction };

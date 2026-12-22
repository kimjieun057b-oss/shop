'use server';

import { revalidatePath } from 'next/cache';

import { createProduct, updateProduct } from '@/lib/db/products';
import { uploadImage } from '@/lib/storage/images';

import { PRODUCTS_PATH } from '../_components/nav-config';
import type { ProductFormValues } from './_components/types';

async function createProductAction(values: ProductFormValues, thumbnailFile?: File | null): Promise<void> {
  const thumbnailUrl = thumbnailFile ? await uploadImage(thumbnailFile, 'products') : '';
  await createProduct(values, thumbnailUrl);
  revalidatePath(PRODUCTS_PATH);
}

async function updateProductAction(
  id: number,
  values: ProductFormValues,
  thumbnailFile?: File | null
): Promise<void> {
  const thumbnailUrl = thumbnailFile ? await uploadImage(thumbnailFile, 'products') : '';
  await updateProduct(id, values, thumbnailUrl);
  revalidatePath(PRODUCTS_PATH);
  revalidatePath(`${PRODUCTS_PATH}/${id}/edit`);
  revalidatePath(`/products/${id}`);
}

export { createProductAction, updateProductAction };

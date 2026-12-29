'use server';

import { revalidatePath } from 'next/cache';

import { getSessionUser } from '@/lib/auth/session';
import { createReview } from '@/lib/db/reviews';
import { uploadImage } from '@/lib/storage/images';

type ActionResult = { error?: string };

async function createReviewAction(
  productId: number,
  orderItemId: number,
  rating: number,
  content: string,
  imageFiles: File[]
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) return { error: '로그인이 필요합니다.' };

  try {
    const images = await Promise.all(
      imageFiles.filter((file) => file.size > 0).map((file) => uploadImage(file, 'reviews'))
    );
    await createReview({ userId: user.id, orderItemId, rating, content, images });
  } catch (err) {
    return { error: err instanceof Error ? err.message : '리뷰 등록 중 오류가 발생했습니다.' };
  }

  revalidatePath(`/products/${productId}`);
  return {};
}

export { createReviewAction };

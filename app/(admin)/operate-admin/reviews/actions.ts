'use server';

import { revalidatePath } from 'next/cache';

import { replyToReview, updateReviewStatus } from '@/lib/db/reviews';

import { REVIEWS_PATH } from '../_components/nav-config';
import type { ReviewStatus } from './_components/types';

type ReviewActionResult = {
  error?: string;
};

async function replyToReviewAction(id: number, reply: string): Promise<ReviewActionResult> {
  if (reply.trim().length === 0) {
    return { error: '답변 내용을 입력해 주세요.' };
  }

  try {
    await replyToReview(id, reply);
  } catch (err) {
    return { error: err instanceof Error ? err.message : '답변 등록 중 오류가 발생했습니다.' };
  }

  revalidatePath(REVIEWS_PATH);
  return {};
}

async function setReviewStatusAction(id: number, status: ReviewStatus): Promise<ReviewActionResult> {
  try {
    await updateReviewStatus(id, status);
  } catch (err) {
    return { error: err instanceof Error ? err.message : '처리 중 오류가 발생했습니다.' };
  }

  revalidatePath(REVIEWS_PATH);
  return {};
}

export { replyToReviewAction, setReviewStatusAction };

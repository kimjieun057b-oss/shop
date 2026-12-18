'use server';

import { revalidatePath } from 'next/cache';

import { replyToInquiry } from '@/lib/db/cs-inquiries';

import { CS_PATH } from '../_components/nav-config';

type ReplyToInquiryActionResult = {
  error?: string;
};

async function replyToInquiryAction(id: number, reply: string): Promise<ReplyToInquiryActionResult> {
  if (reply.trim().length === 0) {
    return { error: '답변 내용을 입력해 주세요.' };
  }

  try {
    await replyToInquiry(id, reply);
  } catch (err) {
    return { error: err instanceof Error ? err.message : '답변 등록 중 오류가 발생했습니다.' };
  }

  revalidatePath(CS_PATH);
  return {};
}

export { replyToInquiryAction };

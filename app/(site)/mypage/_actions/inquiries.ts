'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';

import { getSessionUser } from '@/lib/auth/session';
import { createInquiry } from '@/lib/db/cs-inquiries';
import { getOrderById } from '@/lib/db/orders';

type InquiryActionState = {
  error?: string;
};

const inquirySchema = z.object({
  type: z.enum(['상품문의', '배송문의', '교환', '환불', '기타']),
  title: z.string().trim().min(1, '제목을 입력해 주세요.'),
  content: z.string().trim().min(1, '문의 내용을 입력해 주세요.'),
  orderId: z.string(),
});

async function createInquiryAction(
  _prevState: InquiryActionState,
  formData: FormData
): Promise<InquiryActionState> {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    return { error: '로그인이 필요합니다.' };
  }

  const parsed = inquirySchema.safeParse({
    type: formData.get('type'),
    title: formData.get('title'),
    content: formData.get('content'),
    orderId: formData.get('orderId') ?? '',
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? '입력값을 확인해 주세요.' };
  }

  const { type, title, content, orderId } = parsed.data;

  let resolvedOrderId: number | null = null;
  if (orderId.trim().length > 0) {
    const order = await getOrderById(sessionUser.id, Number(orderId));
    if (!order) {
      return { error: '선택한 주문을 확인할 수 없습니다.' };
    }
    resolvedOrderId = order.id;
  }

  const id = await createInquiry({
    userId: sessionUser.id,
    orderId: resolvedOrderId,
    type,
    title,
    content,
  });

  revalidatePath('/mypage/inquiries');
  redirect(`/mypage/inquiries/${id}`);
}

export { createInquiryAction };
export type { InquiryActionState };

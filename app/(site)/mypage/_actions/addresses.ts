'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { getSessionUser } from '@/lib/auth/session';
import { createAddress, deleteAddress, setDefaultAddress, updateAddress } from '@/lib/db/addresses';

type AddressActionResult = {
  error?: string;
  id?: number;
};

const addressSchema = z.object({
  label: z.string().trim().min(1, '배송지명을 입력해 주세요.'),
  recipientName: z.string().trim().min(1, '받는 사람을 입력해 주세요.'),
  recipientPhone: z.string().trim().min(1, '연락처를 입력해 주세요.'),
  address: z.string().trim().min(1, '배송지 주소를 입력해 주세요.'),
  isDefault: z.boolean(),
});

type AddressFormInput = z.infer<typeof addressSchema>;

async function createAddressAction(input: AddressFormInput): Promise<AddressActionResult> {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    return { error: '로그인이 필요합니다.' };
  }

  const parsed = addressSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? '입력값을 확인해 주세요.' };
  }

  const address = await createAddress(sessionUser.id, parsed.data);
  revalidatePath('/mypage/addresses');

  return { id: address.id };
}

async function updateAddressAction(id: number, input: AddressFormInput): Promise<AddressActionResult> {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    return { error: '로그인이 필요합니다.' };
  }

  const parsed = addressSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? '입력값을 확인해 주세요.' };
  }

  await updateAddress(sessionUser.id, id, parsed.data);
  revalidatePath('/mypage/addresses');

  return {};
}

async function deleteAddressAction(id: number): Promise<AddressActionResult> {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    return { error: '로그인이 필요합니다.' };
  }

  await deleteAddress(sessionUser.id, id);
  revalidatePath('/mypage/addresses');

  return {};
}

async function setDefaultAddressAction(id: number): Promise<AddressActionResult> {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    return { error: '로그인이 필요합니다.' };
  }

  await setDefaultAddress(sessionUser.id, id);
  revalidatePath('/mypage/addresses');

  return {};
}

export { createAddressAction, deleteAddressAction, setDefaultAddressAction, updateAddressAction };
export type { AddressActionResult, AddressFormInput };

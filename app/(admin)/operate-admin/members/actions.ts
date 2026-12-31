'use server';

import { revalidatePath } from 'next/cache';

import type { CouponDisplayItem } from '@/lib/db/coupons';
import { getUserCouponsForDisplay, issueCouponToUser } from '@/lib/db/coupons';
import { adjustMileageByAdmin, getMileageBalance, getMileageHistoryForUser } from '@/lib/db/mileage';
import type { MileageHistoryItem } from '@/lib/db/mileage';
import { updateUserStatus } from '@/lib/db/users';

import { MEMBERS_PATH } from '../_components/nav-config';
import type { MemberStatus } from './_components/types';

type UpdateStatusResult = { error?: string };

async function updateMemberStatusAction(
  id: number,
  status: MemberStatus,
  reason: string
): Promise<UpdateStatusResult> {
  if (status !== '정상' && !reason.trim()) {
    return { error: '정지·탈퇴 사유를 입력해 주세요.' };
  }
  await updateUserStatus(id, status, reason);
  revalidatePath(MEMBERS_PATH);
  return {};
}

async function getMemberCouponsAction(memberId: number): Promise<CouponDisplayItem[]> {
  return getUserCouponsForDisplay(memberId);
}

async function issueCouponToMemberAction(memberId: number, couponId: number): Promise<void> {
  await issueCouponToUser(couponId, memberId);
  revalidatePath(MEMBERS_PATH);
}

type MemberMileageResult = { balance: number; history: MileageHistoryItem[] };

async function getMemberMileageAction(memberId: number): Promise<MemberMileageResult> {
  const [balance, history] = await Promise.all([
    getMileageBalance(memberId),
    getMileageHistoryForUser(memberId),
  ]);
  return { balance, history };
}

type AdjustMileageResult = { error?: string };

async function adjustMemberMileageAction(
  memberId: number,
  amount: number,
  isDeduct: boolean,
  reason: string
): Promise<AdjustMileageResult> {
  try {
    await adjustMileageByAdmin(memberId, amount, isDeduct, reason);
    revalidatePath(MEMBERS_PATH);
    return {};
  } catch (error) {
    return { error: error instanceof Error ? error.message : '처리 중 오류가 발생했습니다.' };
  }
}

export {
  adjustMemberMileageAction,
  getMemberCouponsAction,
  getMemberMileageAction,
  issueCouponToMemberAction,
  updateMemberStatusAction,
};

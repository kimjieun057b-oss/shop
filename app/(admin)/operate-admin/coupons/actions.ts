'use server';

import { revalidatePath } from 'next/cache';

import {
  createCouponPolicy,
  getCouponIssuances,
  issueCouponToAllMembers,
  setCouponPolicyStatus,
  updateCouponPolicy,
} from '@/lib/db/coupons';

import { COUPONS_PATH } from '../_components/nav-config';
import type { CouponFormValues, CouponIssuanceItem, CouponStatus } from './_components/types';

async function createCouponPolicyAction(values: CouponFormValues): Promise<number> {
  const id = await createCouponPolicy(values);
  revalidatePath(COUPONS_PATH);
  return id;
}

async function updateCouponPolicyAction(id: number, values: CouponFormValues): Promise<void> {
  await updateCouponPolicy(id, values);
  revalidatePath(COUPONS_PATH);
}

async function setCouponPolicyStatusAction(id: number, status: CouponStatus): Promise<void> {
  await setCouponPolicyStatus(id, status);
  revalidatePath(COUPONS_PATH);
}

async function issueCouponToAllMembersAction(id: number): Promise<number> {
  const count = await issueCouponToAllMembers(id);
  revalidatePath(COUPONS_PATH);
  return count;
}

async function getCouponIssuancesAction(id: number): Promise<CouponIssuanceItem[]> {
  return getCouponIssuances(id);
}

export {
  createCouponPolicyAction,
  getCouponIssuancesAction,
  issueCouponToAllMembersAction,
  setCouponPolicyStatusAction,
  updateCouponPolicyAction,
};

'use server';

import { revalidatePath } from 'next/cache';

import {
  createAdminUser,
  deleteAdminUser,
  findAdminByEmail,
  setAdminUserStatus,
} from '@/lib/db/admin-users';
import {
  updateMileagePolicy,
  updateSeoSettings,
  updateShippingPolicy,
  updateStoreInfo,
  type SeoFileMode,
} from '@/lib/db/settings';
import { hashPassword } from '@/lib/auth/password';
import { uploadImage } from '@/lib/storage/images';

import { SETTINGS_PATH } from '../_components/nav-config';

type ActionResult = { error?: string };

type StoreInfoInput = {
  storeName: string;
  ownerName: string;
  businessNo: string;
  mailOrderBusinessNo: string;
  csPhone: string;
  csHours: string;
  csEmail: string;
};

async function updateStoreInfoAction(input: StoreInfoInput): Promise<ActionResult> {
  if (!input.storeName.trim() || !input.ownerName.trim()) {
    return { error: '쇼핑몰명과 대표자명을 입력해 주세요.' };
  }
  await updateStoreInfo(input);
  revalidatePath(SETTINGS_PATH);
  return {};
}

type ShippingPolicyInput = {
  baseFee: string;
  freeThreshold: string;
  region: string;
  returnPolicy: string;
};

async function updateShippingPolicyAction(input: ShippingPolicyInput): Promise<ActionResult> {
  await updateShippingPolicy({
    baseFee: Number(input.baseFee) || 0,
    freeThreshold: Number(input.freeThreshold) || 0,
    region: input.region,
    returnPolicy: input.returnPolicy,
  });
  revalidatePath(SETTINGS_PATH);
  return {};
}

async function updateMileagePolicyAction(earnRate: string): Promise<ActionResult> {
  const rate = Number(earnRate);
  if (!Number.isFinite(rate) || rate < 0) {
    return { error: '적립률은 0 이상의 숫자로 입력해 주세요.' };
  }
  await updateMileagePolicy(rate);
  revalidatePath(SETTINGS_PATH);
  return {};
}

type SeoSettingsInput = {
  siteName: string;
  siteDescription: string;
  siteUrl: string;
  ogImagePath: string;
  faviconUrl: string;
  metaKeywords: string;
  searchIndexable: boolean;
  robotsMode: SeoFileMode;
  robotsCustomText: string;
  llmsMode: SeoFileMode;
  llmsCustomText: string;
};

async function updateSeoSettingsAction(
  input: SeoSettingsInput,
  ogImageFile?: File | null,
  faviconFile?: File | null
): Promise<ActionResult> {
  if (!input.siteName.trim() || !input.siteUrl.trim()) {
    return { error: '사이트명과 대표 URL을 입력해 주세요.' };
  }

  const ogImagePath = ogImageFile ? await uploadImage(ogImageFile, 'settings') : input.ogImagePath;
  const faviconUrl = faviconFile ? await uploadImage(faviconFile, 'settings') : input.faviconUrl;

  await updateSeoSettings({ ...input, ogImagePath, faviconUrl });
  revalidatePath(SETTINGS_PATH);
  return {};
}

type CreateOperatorInput = {
  name: string;
  email: string;
  password: string;
  passwordConfirm: string;
};

async function createOperatorAction(input: CreateOperatorInput): Promise<ActionResult> {
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();

  if (!name || !email) {
    return { error: '이름과 이메일을 입력해 주세요.' };
  }
  if (input.password.length < 8) {
    return { error: '비밀번호는 8자 이상 입력해 주세요.' };
  }
  if (input.password !== input.passwordConfirm) {
    return { error: '비밀번호가 일치하지 않습니다.' };
  }

  const existing = await findAdminByEmail(email);
  if (existing) {
    return { error: '이미 등록된 이메일입니다.' };
  }

  const passwordHash = await hashPassword(input.password);
  await createAdminUser({ name, email, passwordHash });
  revalidatePath(SETTINGS_PATH);
  return {};
}

async function setOperatorStatusAction(id: number, status: '활성' | '비활성'): Promise<void> {
  await setAdminUserStatus(id, status);
  revalidatePath(SETTINGS_PATH);
}

async function deleteOperatorAction(id: number): Promise<void> {
  await deleteAdminUser(id);
  revalidatePath(SETTINGS_PATH);
}

export {
  createOperatorAction,
  deleteOperatorAction,
  setOperatorStatusAction,
  updateMileagePolicyAction,
  updateSeoSettingsAction,
  updateShippingPolicyAction,
  updateStoreInfoAction,
};

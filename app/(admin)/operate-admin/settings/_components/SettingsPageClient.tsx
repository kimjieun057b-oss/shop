'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Button } from '@/components/common/Button';
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
} from '@/components/common/Dialog';
import { Input } from '@/components/common/Input';
import { Textarea } from '@/components/common/Textarea';
import { Toggle } from '@/components/common/Toggle';
import {
  AdminEmptyState,
  AdminFilterTab,
  AdminFilterTabs,
  AdminFormActions,
  AdminFormField,
  AdminFormGrid,
  AdminFormSection,
  AdminListMeta,
  AdminPageHeader,
  AdminPanel,
  AdminPanelBody,
  AdminTable,
  AdminTableActionButton,
  AdminTableBody,
  AdminTableCell,
  AdminTableHead,
  AdminTableHeadCell,
  AdminTableRow,
  StatusBadge,
  type StatusBadgeTone,
} from '@/components/domain/admin';

import type { AdminUser } from '@/lib/db/admin-users';
import type { StoreSettings } from '@/lib/db/settings';

import { useAdminToastContext } from '../../_components/admin-toast-context';
import {
  createOperatorAction,
  deleteOperatorAction,
  setOperatorStatusAction,
  updateSeoSettingsAction,
  updateShippingPolicyAction,
  updateStoreInfoAction,
} from '../actions';

type SettingsTab = '기본정보' | '배송정책' | 'SEO' | '운영자관리';

const SETTINGS_TABS: SettingsTab[] = ['기본정보', '배송정책', 'SEO', '운영자관리'];

type StoreInfoForm = {
  storeName: string;
  ownerName: string;
  businessNo: string;
  csPhone: string;
  csHours: string;
  csEmail: string;
};

type ShippingPolicyForm = {
  baseFee: string;
  freeThreshold: string;
  region: string;
  returnPolicy: string;
};

type SeoForm = {
  siteName: string;
  siteDescription: string;
  siteUrl: string;
  ogImagePath: string;
  searchIndexable: boolean;
};

const SEO_GENERATED_FILES = [
  { label: 'robots.txt', path: '/robots.txt' },
  { label: 'sitemap.xml', path: '/sitemap.xml' },
  { label: 'llms.txt', path: '/llms.txt' },
] as const;

const ROLE_TONE: Record<AdminUser['role'], StatusBadgeTone> = {
  대표운영자: 'primary',
  부운영자: 'neutral',
};

const STATUS_TONE: Record<AdminUser['status'], StatusBadgeTone> = {
  활성: 'success',
  비활성: 'neutral',
};

type OperatorFormValues = {
  name: string;
  email: string;
  password: string;
  passwordConfirm: string;
};

const EMPTY_OPERATOR_FORM: OperatorFormValues = {
  name: '',
  email: '',
  password: '',
  passwordConfirm: '',
};

type SettingsPageClientProps = {
  settings: StoreSettings;
  operators: AdminUser[];
};

function SettingsPageClient({ settings, operators }: SettingsPageClientProps) {
  const router = useRouter();
  const { showToast } = useAdminToastContext();
  const [tab, setTab] = useState<SettingsTab>('기본정보');

  const [storeInfo, setStoreInfo] = useState<StoreInfoForm>({
    storeName: settings.storeName,
    ownerName: settings.ownerName,
    businessNo: settings.businessNo,
    csPhone: settings.csPhone,
    csHours: settings.csHours,
    csEmail: settings.csEmail,
  });
  const [shippingPolicy, setShippingPolicy] = useState<ShippingPolicyForm>({
    baseFee: String(settings.shippingBaseFee),
    freeThreshold: String(settings.shippingFreeThreshold),
    region: settings.shippingRegion,
    returnPolicy: settings.shippingReturnPolicy,
  });
  const [seo, setSeo] = useState<SeoForm>({
    siteName: settings.seoSiteName,
    siteDescription: settings.seoSiteDescription,
    siteUrl: settings.seoSiteUrl,
    ogImagePath: settings.seoOgImagePath,
    searchIndexable: settings.seoSearchIndexable,
  });

  const [isSavingStoreInfo, setSavingStoreInfo] = useState(false);
  const [isSavingShipping, setSavingShipping] = useState(false);
  const [isSavingSeo, setSavingSeo] = useState(false);

  const [isCreateOpen, setCreateOpen] = useState(false);
  const [operatorForm, setOperatorForm] = useState<OperatorFormValues>(EMPTY_OPERATOR_FORM);
  const [isCreatingOperator, setCreatingOperator] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);

  const deleteTarget = operators.find((operator) => operator.id === deleteTargetId) ?? null;

  async function handleStoreInfoSave() {
    setSavingStoreInfo(true);
    const result = await updateStoreInfoAction(storeInfo);
    setSavingStoreInfo(false);
    showToast(result.error ?? '쇼핑몰 기본정보가 저장되었습니다.');
  }

  async function handleShippingPolicySave() {
    setSavingShipping(true);
    const result = await updateShippingPolicyAction(shippingPolicy);
    setSavingShipping(false);
    showToast(result.error ?? '배송 정책이 저장되었습니다.');
  }

  async function handleSeoSave() {
    setSavingSeo(true);
    const result = await updateSeoSettingsAction(seo);
    setSavingSeo(false);
    showToast(result.error ?? 'SEO 설정이 저장되었습니다.');
  }

  function openCreateOperator() {
    setOperatorForm(EMPTY_OPERATOR_FORM);
    setCreateOpen(true);
  }

  function closeCreateOperator() {
    setCreateOpen(false);
  }

  async function handleCreateOperator() {
    setCreatingOperator(true);
    const result = await createOperatorAction(operatorForm);
    setCreatingOperator(false);

    if (result.error) {
      showToast(result.error);
      return;
    }

    showToast(`${operatorForm.name} 운영자 계정이 생성되었습니다.`);
    closeCreateOperator();
    router.refresh();
  }

  async function handleToggleStatus(operator: AdminUser) {
    const nextStatus = operator.status === '활성' ? '비활성' : '활성';
    await setOperatorStatusAction(operator.id, nextStatus);
    showToast(
      nextStatus === '비활성'
        ? `${operator.name} 계정이 비활성화되었습니다.`
        : `${operator.name} 계정이 활성화되었습니다.`
    );
    router.refresh();
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget) return;
    await deleteOperatorAction(deleteTarget.id);
    showToast(`${deleteTarget.name} 운영자 계정이 삭제되었습니다.`);
    setDeleteTargetId(null);
    router.refresh();
  }

  return (
    <>
      <AdminPageHeader
        title="환경설정"
        description="쇼핑몰 기본정보와 배송 정책, 운영자 계정을 관리합니다."
      />

      <AdminFilterTabs aria-label="환경설정 메뉴">
        {SETTINGS_TABS.map((item) => (
          <AdminFilterTab key={item} active={tab === item} onClick={() => setTab(item)}>
            {item}
          </AdminFilterTab>
        ))}
      </AdminFilterTabs>

      <div className="mt-4.25">
        {tab === '기본정보' && (
          <AdminFormSection
            title="쇼핑몰 기본정보"
            description="쇼핑몰명과 사업자 정보, 고객센터 안내를 설정합니다."
          >
            <div className="flex flex-col gap-4.5">
              <AdminFormGrid>
                <AdminFormField label="쇼핑몰명" required>
                  <Input
                    size="small"
                    placeholder="예) 브랜드 스토어"
                    value={storeInfo.storeName}
                    onChange={(event) =>
                      setStoreInfo((prev) => ({ ...prev, storeName: event.target.value }))
                    }
                  />
                </AdminFormField>
                <AdminFormField label="대표자명" required>
                  <Input
                    size="small"
                    placeholder="예) 김대표"
                    value={storeInfo.ownerName}
                    onChange={(event) =>
                      setStoreInfo((prev) => ({ ...prev, ownerName: event.target.value }))
                    }
                  />
                </AdminFormField>
              </AdminFormGrid>

              <AdminFormField label="사업자등록번호">
                <Input
                  size="small"
                  placeholder="예) 123-45-67890"
                  value={storeInfo.businessNo}
                  onChange={(event) =>
                    setStoreInfo((prev) => ({ ...prev, businessNo: event.target.value }))
                  }
                />
              </AdminFormField>

              <AdminFormGrid>
                <AdminFormField label="고객센터 전화번호">
                  <Input
                    size="small"
                    placeholder="예) 1588-0000"
                    value={storeInfo.csPhone}
                    onChange={(event) =>
                      setStoreInfo((prev) => ({ ...prev, csPhone: event.target.value }))
                    }
                  />
                </AdminFormField>
                <AdminFormField label="고객센터 이메일">
                  <Input
                    size="small"
                    type="email"
                    placeholder="예) cs@brandstore.com"
                    value={storeInfo.csEmail}
                    onChange={(event) =>
                      setStoreInfo((prev) => ({ ...prev, csEmail: event.target.value }))
                    }
                  />
                </AdminFormField>
              </AdminFormGrid>

              <AdminFormField label="고객센터 운영시간">
                <Input
                  size="small"
                  placeholder="예) 평일 09:00 ~ 18:00 (주말·공휴일 휴무)"
                  value={storeInfo.csHours}
                  onChange={(event) =>
                    setStoreInfo((prev) => ({ ...prev, csHours: event.target.value }))
                  }
                />
              </AdminFormField>
            </div>

            <AdminFormActions>
              <Button onClick={handleStoreInfoSave} disabled={isSavingStoreInfo}>
                저장
              </Button>
            </AdminFormActions>
          </AdminFormSection>
        )}

        {tab === '배송정책' && (
          <AdminFormSection
            title="배송 정책"
            description="기본 배송비와 무료배송 기준, 교환·반품 안내를 설정합니다."
          >
            <div className="flex flex-col gap-4.5">
              <AdminFormGrid>
                <AdminFormField label="기본 배송비" hint="원 단위로 입력하세요.">
                  <Input
                    size="small"
                    type="number"
                    value={shippingPolicy.baseFee}
                    onChange={(event) =>
                      setShippingPolicy((prev) => ({ ...prev, baseFee: event.target.value }))
                    }
                  />
                </AdminFormField>
                <AdminFormField label="무료배송 기준금액" hint="이 금액 이상 구매 시 배송비가 무료입니다.">
                  <Input
                    size="small"
                    type="number"
                    value={shippingPolicy.freeThreshold}
                    onChange={(event) =>
                      setShippingPolicy((prev) => ({ ...prev, freeThreshold: event.target.value }))
                    }
                  />
                </AdminFormField>
              </AdminFormGrid>

              <AdminFormField label="배송 지역 안내">
                <Input
                  size="small"
                  placeholder="예) 전국 배송 (제주·도서산간 지역은 추가 배송비가 부과됩니다.)"
                  value={shippingPolicy.region}
                  onChange={(event) =>
                    setShippingPolicy((prev) => ({ ...prev, region: event.target.value }))
                  }
                />
              </AdminFormField>

              <AdminFormField label="교환·반품 안내문">
                <Textarea
                  size="small"
                  className="min-h-32"
                  placeholder="예) 상품 수령 후 7일 이내 교환·반품이 가능합니다."
                  value={shippingPolicy.returnPolicy}
                  onChange={(event) =>
                    setShippingPolicy((prev) => ({ ...prev, returnPolicy: event.target.value }))
                  }
                />
              </AdminFormField>
            </div>

            <AdminFormActions>
              <Button onClick={handleShippingPolicySave} disabled={isSavingShipping}>
                저장
              </Button>
            </AdminFormActions>
          </AdminFormSection>
        )}

        {tab === 'SEO' && (
          <>
            <AdminFormSection
              title="검색엔진 노출 설정 (SEO·AEO·GEO)"
              description="사이트명, 설명, 대표 URL 등 메타데이터와 AI 검색 노출에 쓰이는 정보를 설정합니다."
            >
              <div className="flex flex-col gap-4.5">
                <AdminFormGrid>
                  <AdminFormField label="사이트명" required>
                    <Input
                      size="small"
                      placeholder="예) 쇼핑몰"
                      value={seo.siteName}
                      onChange={(event) =>
                        setSeo((prev) => ({ ...prev, siteName: event.target.value }))
                      }
                    />
                  </AdminFormField>
                  <AdminFormField label="대표 URL" required hint="https://로 시작하는 실제 배포 도메인">
                    <Input
                      size="small"
                      placeholder="https://www.example.com"
                      value={seo.siteUrl}
                      onChange={(event) =>
                        setSeo((prev) => ({ ...prev, siteUrl: event.target.value }))
                      }
                    />
                  </AdminFormField>
                </AdminFormGrid>

                <AdminFormField
                  label="사이트 설명"
                  hint="검색 결과 및 OG 미리보기, llms.txt에 사용됩니다."
                >
                  <Textarea
                    size="small"
                    className="min-h-27"
                    placeholder="쇼핑몰 설명을 입력하세요."
                    value={seo.siteDescription}
                    onChange={(event) =>
                      setSeo((prev) => ({ ...prev, siteDescription: event.target.value }))
                    }
                  />
                </AdminFormField>

                <AdminFormField
                  label="OG 이미지 경로"
                  hint="카카오톡·SNS 공유 시 노출되는 썸네일 이미지 경로입니다."
                >
                  <Input
                    size="small"
                    placeholder="/og-image.png"
                    value={seo.ogImagePath}
                    onChange={(event) =>
                      setSeo((prev) => ({ ...prev, ogImagePath: event.target.value }))
                    }
                  />
                </AdminFormField>

                <div className="flex items-center justify-between rounded-md border border-gray-200 bg-gray-50 px-3.75 py-3">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-medium text-gray-700">검색엔진 노출</span>
                    <span className="text-sm text-gray-400">
                      끄면 모든 검색엔진·AI 크롤러에 noindex가 적용됩니다.
                    </span>
                  </div>
                  <Toggle
                    checked={seo.searchIndexable}
                    onCheckedChange={(checked) =>
                      setSeo((prev) => ({ ...prev, searchIndexable: checked }))
                    }
                  />
                </div>
              </div>

              <AdminFormActions>
                <Button onClick={handleSeoSave} disabled={isSavingSeo}>
                  저장
                </Button>
              </AdminFormActions>
            </AdminFormSection>

            <AdminFormSection
              title="자동 생성 파일"
              description="아래 파일들은 위 설정을 바탕으로 자동 생성되며, 직접 수정할 수 없습니다."
            >
              <div className="flex flex-col gap-2">
                {SEO_GENERATED_FILES.map((file) => (
                  <a
                    key={file.path}
                    href={file.path}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-md border border-gray-200 px-3.75 py-3 text-sm text-gray-700 hover:border-primary/40 hover:bg-gray-50"
                  >
                    <span className="font-medium">{file.label}</span>
                    <span className="text-gray-400">{file.path} 바로가기 ↗</span>
                  </a>
                ))}
              </div>
            </AdminFormSection>
          </>
        )}

        {tab === '운영자관리' && (
          <>
            <div className="mb-3.5 flex items-center justify-end">
              <Button size="small" onClick={openCreateOperator}>
                {operators.length === 0 ? '+ 대표운영자 등록' : '+ 부운영자 등록'}
              </Button>
            </div>

            <AdminPanel>
              <AdminListMeta label="운영자 목록" count={`총 ${operators.length}명`} />
              <AdminPanelBody>
                {operators.length === 0 ? (
                  <AdminEmptyState>등록된 운영자가 없습니다. 첫 계정을 등록하면 대표운영자가 됩니다.</AdminEmptyState>
                ) : (
                  <AdminTable>
                    <AdminTableHead>
                      <AdminTableRow>
                        <AdminTableHeadCell density="comfortable">이름</AdminTableHeadCell>
                        <AdminTableHeadCell density="comfortable">이메일</AdminTableHeadCell>
                        <AdminTableHeadCell density="comfortable">권한</AdminTableHeadCell>
                        <AdminTableHeadCell density="comfortable">상태</AdminTableHeadCell>
                        <AdminTableHeadCell density="comfortable">생성일</AdminTableHeadCell>
                        <AdminTableHeadCell density="comfortable">최근 로그인</AdminTableHeadCell>
                        <AdminTableHeadCell density="comfortable">관리</AdminTableHeadCell>
                      </AdminTableRow>
                    </AdminTableHead>
                    <AdminTableBody>
                      {operators.map((operator) => (
                        <AdminTableRow key={operator.id}>
                          <AdminTableCell density="comfortable" className="font-medium text-gray-800">
                            {operator.name}
                          </AdminTableCell>
                          <AdminTableCell density="comfortable">{operator.email}</AdminTableCell>
                          <AdminTableCell density="comfortable">
                            <StatusBadge tone={ROLE_TONE[operator.role]}>
                              {operator.role}
                            </StatusBadge>
                          </AdminTableCell>
                          <AdminTableCell density="comfortable">
                            <StatusBadge tone={STATUS_TONE[operator.status]}>
                              {operator.status}
                            </StatusBadge>
                          </AdminTableCell>
                          <AdminTableCell density="comfortable">{operator.createdAt}</AdminTableCell>
                          <AdminTableCell density="comfortable" className="text-gray-500">
                            {operator.lastLoginAt ?? '-'}
                          </AdminTableCell>
                          <AdminTableCell density="comfortable">
                            {operator.role === '대표운영자' ? (
                              <span className="text-sm text-gray-300">-</span>
                            ) : (
                              <div className="flex items-center gap-1.5">
                                <AdminTableActionButton onClick={() => handleToggleStatus(operator)}>
                                  {operator.status === '활성' ? '비활성화' : '활성화'}
                                </AdminTableActionButton>
                                <AdminTableActionButton onClick={() => setDeleteTargetId(operator.id)}>
                                  삭제
                                </AdminTableActionButton>
                              </div>
                            )}
                          </AdminTableCell>
                        </AdminTableRow>
                      ))}
                    </AdminTableBody>
                  </AdminTable>
                )}
              </AdminPanelBody>
            </AdminPanel>
          </>
        )}
      </div>

      <Dialog
        open={isCreateOpen}
        onOpenChange={(open) => {
          if (!open) closeCreateOperator();
        }}
      >
        <DialogContent className="w-full max-w-105">
          <DialogHeader
            title={operators.length === 0 ? '대표운영자 등록' : '부운영자 등록'}
            description="등록된 운영자가 없으면 첫 계정이 대표운영자가 됩니다."
          />
          <DialogBody>
            <div className="flex flex-col gap-4">
              <AdminFormField label="이름" required>
                <Input
                  size="small"
                  placeholder="예) 이부장"
                  value={operatorForm.name}
                  onChange={(event) =>
                    setOperatorForm((prev) => ({ ...prev, name: event.target.value }))
                  }
                />
              </AdminFormField>
              <AdminFormField label="이메일(아이디)" required>
                <Input
                  size="small"
                  type="email"
                  placeholder="예) manager@brandstore.com"
                  value={operatorForm.email}
                  onChange={(event) =>
                    setOperatorForm((prev) => ({ ...prev, email: event.target.value }))
                  }
                />
              </AdminFormField>
              <AdminFormGrid>
                <AdminFormField label="초기 비밀번호" required hint="8자 이상 입력하세요.">
                  <Input
                    size="small"
                    type="password"
                    autoComplete="new-password"
                    value={operatorForm.password}
                    onChange={(event) =>
                      setOperatorForm((prev) => ({ ...prev, password: event.target.value }))
                    }
                  />
                </AdminFormField>
                <AdminFormField label="비밀번호 확인" required>
                  <Input
                    size="small"
                    type="password"
                    autoComplete="new-password"
                    value={operatorForm.passwordConfirm}
                    onChange={(event) =>
                      setOperatorForm((prev) => ({ ...prev, passwordConfirm: event.target.value }))
                    }
                  />
                </AdminFormField>
              </AdminFormGrid>
              <div className="flex items-center justify-between rounded-md border border-gray-200 bg-gray-50 px-3.75 py-3">
                <span className="text-sm font-medium text-gray-700">권한</span>
                <StatusBadge tone="neutral">{operators.length === 0 ? '대표운영자' : '부운영자'}</StatusBadge>
              </div>
            </div>
          </DialogBody>
          <DialogFooter>
            <Button variant="outline" onClick={closeCreateOperator}>
              취소
            </Button>
            <Button onClick={handleCreateOperator} disabled={isCreatingOperator}>
              등록
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={deleteTarget != null}
        onOpenChange={(open) => {
          if (!open) setDeleteTargetId(null);
        }}
      >
        <DialogContent className="w-full max-w-95">
          <DialogHeader
            title="운영자 계정을 삭제할까요?"
            description={
              deleteTarget ? `'${deleteTarget.name}' 계정이 삭제되며 되돌릴 수 없습니다.` : undefined
            }
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTargetId(null)}>
              취소
            </Button>
            <Button onClick={handleDeleteConfirm}>삭제</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export { SettingsPageClient };

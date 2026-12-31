'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';

import { Button } from '@/components/common/Button';
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
} from '@/components/common/Dialog';
import { Input } from '@/components/common/Input';
import { Toggle } from '@/components/common/Toggle';
import {
  AdminEmptyState,
  AdminFilterTab,
  AdminFilterTabs,
  AdminFormField,
  AdminFormGrid,
  AdminListMeta,
  AdminPageHeader,
  AdminPanel,
  AdminPanelBody,
  AdminSearchInput,
  AdminSelect,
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
import { formatCouponDiscountLabel } from '@/lib/coupon';

import { useAdminToastContext } from '../../_components/admin-toast-context';
import {
  createCouponPolicyAction,
  getCouponIssuancesAction,
  issueCouponToAllMembersAction,
  setCouponPolicyStatusAction,
  updateCouponPolicyAction,
} from '../actions';
import type {
  CouponFormValues,
  CouponIssuanceItem,
  CouponListItem,
  CouponStatus,
} from './types';

type CouponsPageClientProps = {
  coupons: CouponListItem[];
};

type StatusFilter = '전체' | CouponStatus;

const STATUS_FILTERS: StatusFilter[] = ['전체', '사용', '중지'];

const STATUS_TONE: Record<CouponStatus, StatusBadgeTone> = {
  사용: 'success',
  중지: 'neutral',
};

const ISSUANCE_STATUS_TONE: Record<CouponIssuanceItem['status'], StatusBadgeTone> = {
  사용가능: 'success',
  사용완료: 'neutral',
  기간만료: 'danger',
};

const EMPTY_FORM: CouponFormValues = {
  name: '',
  discountType: 'fixed',
  discountValue: '',
  minOrderAmount: '',
  maxDiscountAmount: '',
  validDays: '30',
  status: '사용',
};

function formatWon(value: number) {
  return `₩${value.toLocaleString('ko-KR')}`;
}

function CouponsPageClient({ coupons: initialCoupons }: CouponsPageClientProps) {
  const router = useRouter();
  const { showToast } = useAdminToastContext();

  const [coupons, setCoupons] = useState<CouponListItem[]>(initialCoupons);

  useEffect(() => {
    setCoupons(initialCoupons);
  }, [initialCoupons]);
  const [keyword, setKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('전체');

  const [editTargetId, setEditTargetId] = useState<number | null>(null);
  const [form, setForm] = useState<CouponFormValues>(EMPTY_FORM);
  const [isFormOpen, setFormOpen] = useState(false);

  const [issueAllTargetId, setIssueAllTargetId] = useState<number | null>(null);
  const [isIssuingAll, setIsIssuingAll] = useState(false);

  const [issuanceTargetId, setIssuanceTargetId] = useState<number | null>(null);
  const [issuances, setIssuances] = useState<CouponIssuanceItem[]>([]);
  const [isLoadingIssuances, setIsLoadingIssuances] = useState(false);

  const editTarget = coupons.find((coupon) => coupon.id === editTargetId) ?? null;
  const issueAllTarget = coupons.find((coupon) => coupon.id === issueAllTargetId) ?? null;
  const issuanceTarget = coupons.find((coupon) => coupon.id === issuanceTargetId) ?? null;

  const filtered = useMemo(() => {
    const term = keyword.trim().toLowerCase();
    return coupons.filter((coupon) => {
      if (statusFilter !== '전체' && coupon.status !== statusFilter) return false;
      if (term && !coupon.name.toLowerCase().includes(term)) return false;
      return true;
    });
  }, [coupons, keyword, statusFilter]);

  function openCreateForm() {
    setEditTargetId(null);
    setForm(EMPTY_FORM);
    setFormOpen(true);
  }

  function openEditForm(coupon: CouponListItem) {
    setEditTargetId(coupon.id);
    setForm({
      name: coupon.name,
      discountType: coupon.discountType,
      discountValue: String(coupon.discountValue),
      minOrderAmount: String(coupon.minOrderAmount),
      maxDiscountAmount: String(coupon.maxDiscountAmount),
      validDays: String(coupon.validDays),
      status: coupon.status,
    });
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditTargetId(null);
  }

  async function handleSubmitForm() {
    const name = form.name.trim();
    const discountValue = Number(form.discountValue);
    const validDays = Number(form.validDays);

    if (!name) {
      showToast('쿠폰명을 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(discountValue) || discountValue <= 0) {
      showToast('할인 값을 1 이상의 숫자로 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(validDays) || validDays <= 0) {
      showToast('유효기간(일)을 1 이상의 숫자로 입력해 주세요.');
      return;
    }

    try {
      if (editTargetId == null) {
        const id = await createCouponPolicyAction(form);
        setCoupons((prev) => [
          {
            id,
            name,
            discountType: form.discountType,
            discountValue,
            minOrderAmount: Number(form.minOrderAmount) || 0,
            maxDiscountAmount: form.discountType === 'percent' ? Number(form.maxDiscountAmount) || 0 : 0,
            validDays,
            status: form.status,
            createdAt: new Date().toISOString().slice(0, 10),
            issuedCount: 0,
          },
          ...prev,
        ]);
        showToast(`'${name}' 쿠폰이 등록되었습니다.`);
      } else {
        await updateCouponPolicyAction(editTargetId, form);
        setCoupons((prev) =>
          prev.map((coupon) =>
            coupon.id === editTargetId
              ? {
                  ...coupon,
                  name,
                  discountType: form.discountType,
                  discountValue,
                  minOrderAmount: Number(form.minOrderAmount) || 0,
                  maxDiscountAmount:
                    form.discountType === 'percent' ? Number(form.maxDiscountAmount) || 0 : 0,
                  validDays,
                  status: form.status,
                }
              : coupon
          )
        );
        showToast(`'${name}' 쿠폰이 수정되었습니다.`);
      }
      router.refresh();
      closeForm();
    } catch {
      showToast('저장 중 오류가 발생했습니다. 다시 시도해 주세요.');
    }
  }

  async function handleToggleStatus(coupon: CouponListItem) {
    const nextStatus: CouponStatus = coupon.status === '사용' ? '중지' : '사용';
    setCoupons((prev) =>
      prev.map((item) => (item.id === coupon.id ? { ...item, status: nextStatus } : item))
    );
    showToast(
      nextStatus === '사용'
        ? `'${coupon.name}' 쿠폰이 사용 처리되었습니다.`
        : `'${coupon.name}' 쿠폰이 중지 처리되었습니다(신규 발급만 막습니다).`
    );

    try {
      await setCouponPolicyStatusAction(coupon.id, nextStatus);
    } catch {
      setCoupons((prev) =>
        prev.map((item) => (item.id === coupon.id ? { ...item, status: coupon.status } : item))
      );
      showToast('처리 중 오류가 발생했습니다. 다시 시도해 주세요.');
    }
  }

  async function handleIssueAllConfirm() {
    if (!issueAllTarget) return;
    setIsIssuingAll(true);
    try {
      const count = await issueCouponToAllMembersAction(issueAllTarget.id);
      setCoupons((prev) =>
        prev.map((item) =>
          item.id === issueAllTarget.id ? { ...item, issuedCount: item.issuedCount + count } : item
        )
      );
      showToast(`'${issueAllTarget.name}' 쿠폰을 ${count}명에게 발급했습니다.`);
      setIssueAllTargetId(null);
    } catch {
      showToast('발급 중 오류가 발생했습니다. 다시 시도해 주세요.');
    } finally {
      setIsIssuingAll(false);
    }
  }

  async function openIssuances(coupon: CouponListItem) {
    setIssuanceTargetId(coupon.id);
    setIssuances([]);
    setIsLoadingIssuances(true);
    try {
      setIssuances(await getCouponIssuancesAction(coupon.id));
    } catch {
      showToast('발급내역을 불러오지 못했습니다.');
    } finally {
      setIsLoadingIssuances(false);
    }
  }

  return (
    <>
      <AdminPageHeader
        title="쿠폰관리"
        description="쿠폰 정책을 등록하고, 회원 개별 또는 전체 발급과 발급내역을 관리합니다."
        actions={
          <Button size="small" onClick={openCreateForm}>
            + 쿠폰 등록
          </Button>
        }
      />

      <AdminFilterTabs>
        {STATUS_FILTERS.map((status) => (
          <AdminFilterTab
            key={status}
            active={statusFilter === status}
            onClick={() => setStatusFilter(status)}
          >
            {status}
          </AdminFilterTab>
        ))}
      </AdminFilterTabs>

      <div className="mb-4.25 mt-3.75 flex items-center justify-between gap-2">
        <AdminSearchInput
          placeholder="쿠폰명 검색"
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
        />
      </div>

      <AdminPanel>
        <AdminListMeta label="쿠폰 목록" count={`총 ${filtered.length}건`} />
        <AdminPanelBody>
          {filtered.length === 0 ? (
            <AdminEmptyState>조건에 맞는 쿠폰이 없습니다.</AdminEmptyState>
          ) : (
            <AdminTable>
              <AdminTableHead>
                <AdminTableRow>
                  <AdminTableHeadCell density="comfortable">쿠폰명</AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable">할인</AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable">최소주문금액</AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable">유효기간</AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable">발급수</AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable">상태</AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable">관리</AdminTableHeadCell>
                </AdminTableRow>
              </AdminTableHead>
              <AdminTableBody>
                {filtered.map((coupon) => (
                  <AdminTableRow key={coupon.id}>
                    <AdminTableCell density="comfortable" className="font-medium text-gray-800">
                      {coupon.name}
                    </AdminTableCell>
                    <AdminTableCell density="comfortable">{formatCouponDiscountLabel(coupon)}</AdminTableCell>
                    <AdminTableCell density="comfortable">
                      {coupon.minOrderAmount > 0 ? formatWon(coupon.minOrderAmount) : '제한 없음'}
                    </AdminTableCell>
                    <AdminTableCell density="comfortable">발급일로부터 {coupon.validDays}일</AdminTableCell>
                    <AdminTableCell density="comfortable">{coupon.issuedCount}건</AdminTableCell>
                    <AdminTableCell density="comfortable">
                      <StatusBadge tone={STATUS_TONE[coupon.status]}>{coupon.status}</StatusBadge>
                    </AdminTableCell>
                    <AdminTableCell density="comfortable">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <AdminTableActionButton onClick={() => openEditForm(coupon)}>수정</AdminTableActionButton>
                        <AdminTableActionButton onClick={() => handleToggleStatus(coupon)}>
                          {coupon.status === '사용' ? '중지' : '사용 처리'}
                        </AdminTableActionButton>
                        <AdminTableActionButton
                          disabled={coupon.status !== '사용'}
                          title={coupon.status !== '사용' ? '중지된 쿠폰은 발급할 수 없습니다.' : undefined}
                          onClick={() => setIssueAllTargetId(coupon.id)}
                        >
                          전체발급
                        </AdminTableActionButton>
                        <AdminTableActionButton onClick={() => openIssuances(coupon)}>
                          발급내역
                        </AdminTableActionButton>
                      </div>
                    </AdminTableCell>
                  </AdminTableRow>
                ))}
              </AdminTableBody>
            </AdminTable>
          )}
        </AdminPanelBody>
      </AdminPanel>

      <Dialog
        open={isFormOpen}
        onOpenChange={(open) => {
          if (!open) closeForm();
        }}
      >
        <DialogContent className="w-full max-w-115">
          <DialogHeader
            title={editTarget ? '쿠폰 수정' : '쿠폰 등록'}
            description="마이페이지 쿠폰함과 체크아웃 쿠폰 선택지에 함께 반영됩니다."
          />
          <DialogBody>
            <div className="flex flex-col gap-4">
              <AdminFormField label="쿠폰명" required>
                <Input
                  size="small"
                  placeholder="예) 신규회원 웰컴 쿠폰"
                  value={form.name}
                  onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
                />
              </AdminFormField>
              <AdminFormGrid>
                <AdminFormField label="할인 방식" required>
                  <AdminSelect
                    className="w-full"
                    value={form.discountType}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        discountType: event.target.value as CouponFormValues['discountType'],
                      }))
                    }
                  >
                    <option value="fixed">정액 할인</option>
                    <option value="percent">정률 할인</option>
                  </AdminSelect>
                </AdminFormField>
                <AdminFormField label={form.discountType === 'fixed' ? '할인 금액(원)' : '할인율(%)'} required>
                  <Input
                    size="small"
                    type="number"
                    min={1}
                    value={form.discountValue}
                    onChange={(event) =>
                      setForm((prev) => ({ ...prev, discountValue: event.target.value }))
                    }
                  />
                </AdminFormField>
                <AdminFormField label="최소주문금액(원)" hint="0이면 제한 없음">
                  <Input
                    size="small"
                    type="number"
                    min={0}
                    value={form.minOrderAmount}
                    onChange={(event) =>
                      setForm((prev) => ({ ...prev, minOrderAmount: event.target.value }))
                    }
                  />
                </AdminFormField>
                {form.discountType === 'percent' && (
                  <AdminFormField label="최대 할인금액(원)" hint="0이면 제한 없음">
                    <Input
                      size="small"
                      type="number"
                      min={0}
                      value={form.maxDiscountAmount}
                      onChange={(event) =>
                        setForm((prev) => ({ ...prev, maxDiscountAmount: event.target.value }))
                      }
                    />
                  </AdminFormField>
                )}
                <AdminFormField label="유효기간(일)" required hint="발급일로부터 사용 가능한 일수">
                  <Input
                    size="small"
                    type="number"
                    min={1}
                    value={form.validDays}
                    onChange={(event) => setForm((prev) => ({ ...prev, validDays: event.target.value }))}
                  />
                </AdminFormField>
                <div className="flex items-end pb-1.5">
                  <Toggle
                    label="사용"
                    checked={form.status === '사용'}
                    onCheckedChange={(checked) =>
                      setForm((prev) => ({ ...prev, status: checked ? '사용' : '중지' }))
                    }
                  />
                </div>
              </AdminFormGrid>
            </div>
          </DialogBody>
          <DialogFooter>
            <Button variant="outline" onClick={closeForm}>
              취소
            </Button>
            <Button onClick={handleSubmitForm}>{editTarget ? '저장' : '등록'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={issueAllTarget != null}
        onOpenChange={(open) => {
          if (!open) setIssueAllTargetId(null);
        }}
      >
        <DialogContent className="w-full max-w-95">
          <DialogHeader
            title="전체 회원에게 발급할까요?"
            description={
              issueAllTarget
                ? `현재 '정상' 상태인 전체 회원에게 '${issueAllTarget.name}' 쿠폰을 발급합니다.`
                : undefined
            }
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setIssueAllTargetId(null)}>
              취소
            </Button>
            <Button onClick={handleIssueAllConfirm} disabled={isIssuingAll}>
              발급
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={issuanceTarget != null}
        onOpenChange={(open) => {
          if (!open) setIssuanceTargetId(null);
        }}
      >
        <DialogContent className="w-full max-w-120">
          {issuanceTarget != null && (
            <>
              <DialogHeader title={`'${issuanceTarget.name}' 발급내역`} description={`총 ${issuances.length}건`} />
              <DialogBody>
                {isLoadingIssuances ? (
                  <p className="py-6 text-center text-sm text-gray-400">불러오는 중...</p>
                ) : issuances.length === 0 ? (
                  <p className="py-6 text-center text-sm text-gray-400">발급 내역이 없습니다.</p>
                ) : (
                  <ul className="flex max-h-90 flex-col divide-y divide-gray-100 overflow-y-auto">
                    {issuances.map((issuance) => (
                      <li key={issuance.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                        <div className="min-w-0">
                          <p className="truncate font-medium text-gray-800">{issuance.memberName}</p>
                          <p className="truncate text-gray-400">{issuance.memberEmail}</p>
                        </div>
                        <div className="shrink-0 text-right text-gray-500">
                          <StatusBadge tone={ISSUANCE_STATUS_TONE[issuance.status]}>
                            {issuance.status}
                          </StatusBadge>
                          <p className="mt-1">
                            {issuance.issuedAt} ~ {issuance.expiresAt}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </DialogBody>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIssuanceTargetId(null)}>
                  닫기
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

export { CouponsPageClient };

'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';

import { Button } from '@/components/common/Button';
import { CheckBox } from '@/components/common/CheckBox';
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
} from '@/components/common/Dialog';
import { Input } from '@/components/common/Input';
import {
  AdminEmptyState,
  AdminFilterTab,
  AdminFilterTabs,
  AdminListMeta,
  AdminPageHeader,
  AdminPagination,
  AdminPanel,
  AdminPanelBody,
  AdminSearchInput,
  AdminSelect,
  AdminSummaryCard,
  AdminTable,
  AdminTableActionButton,
  AdminTableBody,
  AdminTableCell,
  AdminTableHead,
  AdminTableHeadCell,
  AdminTableRow,
  AdminToolbar,
  StatusBadge,
  type StatusBadgeTone,
} from '@/components/domain/admin';

import type { CouponListItem } from '@/app/(admin)/operate-admin/coupons/_components/types';
import type { CouponDisplayItem } from '@/lib/db/coupons';
import type { MileageHistoryItem } from '@/lib/db/mileage';
import { cn } from '@/lib/utils';

import { useAdminToastContext } from '../../_components/admin-toast-context';
import {
  adjustMemberMileageAction,
  getMemberCouponsAction,
  getMemberMileageAction,
  issueCouponToMemberAction,
  updateMemberStatusAction,
} from '../actions';
import type { MemberListItem, MemberStatus } from './types';

const PAGE_SIZE = 10;

const STATUS_TONE: Record<MemberStatus, StatusBadgeTone> = {
  정상: 'success',
  정지: 'danger',
  탈퇴: 'neutral',
};

type StatusFilter = '전체' | MemberStatus;

const STATUS_FILTERS: StatusFilter[] = ['전체', '정상', '정지', '탈퇴'];

type SortOption = 'latest' | 'oldest' | 'spent';

function formatPrice(value: number) {
  return `₩${value.toLocaleString('ko-KR')}`;
}

type MembersPageClientProps = {
  members: MemberListItem[];
  couponOptions: CouponListItem[];
};

function MembersPageClient({ members: initialMembers, couponOptions }: MembersPageClientProps) {
  const router = useRouter();
  const { showToast } = useAdminToastContext();

  const [members, setMembers] = useState<MemberListItem[]>(initialMembers);

  useEffect(() => {
    setMembers(initialMembers);
  }, [initialMembers]);
  const [keyword, setKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('전체');
  const [sortOption, setSortOption] = useState<SortOption>('latest');
  const [page, setPage] = useState(1);

  const [detailMemberId, setDetailMemberId] = useState<number | null>(null);
  const [pendingStatus, setPendingStatus] = useState<MemberStatus>('정상');
  const [statusReason, setStatusReason] = useState('');
  const [memberCoupons, setMemberCoupons] = useState<CouponDisplayItem[]>([]);
  const [isLoadingCoupons, setIsLoadingCoupons] = useState(false);
  const [issueCouponId, setIssueCouponId] = useState('');
  const [isIssuingCoupon, setIsIssuingCoupon] = useState(false);

  const [memberMileageBalance, setMemberMileageBalance] = useState(0);
  const [memberMileageHistory, setMemberMileageHistory] = useState<MileageHistoryItem[]>([]);
  const [isLoadingMileage, setIsLoadingMileage] = useState(false);
  const [mileageAmount, setMileageAmount] = useState('');
  const [mileageDirection, setMileageDirection] = useState<'지급' | '차감'>('지급');
  const [mileageReason, setMileageReason] = useState('');
  const [isAdjustingMileage, setIsAdjustingMileage] = useState(false);

  const summary = useMemo(() => {
    const normal = members.filter((member) => member.status === '정상').length;
    const suspended = members.filter((member) => member.status === '정지').length;
    const withdrawn = members.filter((member) => member.status === '탈퇴').length;
    return { total: members.length, normal, suspended, withdrawn };
  }, [members]);

  const filtered = useMemo(() => {
    const term = keyword.trim().toLowerCase();

    const result = members.filter((member) => {
      if (statusFilter !== '전체' && member.status !== statusFilter) return false;
      if (
        term &&
        !member.name.toLowerCase().includes(term) &&
        !member.email.toLowerCase().includes(term) &&
        !member.phone.toLowerCase().includes(term)
      ) {
        return false;
      }
      return true;
    });

    return [...result].sort((a, b) => {
      if (sortOption === 'oldest') return a.createdAt.localeCompare(b.createdAt);
      if (sortOption === 'spent') return b.totalSpent - a.totalSpent;
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [members, keyword, statusFilter, sortOption]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const detailMember = members.find((member) => member.id === detailMemberId) ?? null;

  function applyFilter(update: () => void) {
    update();
    setPage(1);
  }

  function handleReset() {
    setKeyword('');
    setStatusFilter('전체');
    setSortOption('latest');
    setPage(1);
  }

  function openDetail(member: MemberListItem) {
    setDetailMemberId(member.id);
    setPendingStatus(member.status);
    setStatusReason('');
    setIssueCouponId('');
    setMileageAmount('');
    setMileageReason('');
    setMileageDirection('지급');
    loadMemberCoupons(member.id);
    loadMemberMileage(member.id);
  }

  function closeDetail() {
    setDetailMemberId(null);
  }

  async function loadMemberCoupons(memberId: number) {
    setMemberCoupons([]);
    setIsLoadingCoupons(true);
    try {
      setMemberCoupons(await getMemberCouponsAction(memberId));
    } catch {
      showToast('보유 쿠폰을 불러오지 못했습니다.');
    } finally {
      setIsLoadingCoupons(false);
    }
  }

  async function loadMemberMileage(memberId: number) {
    setMemberMileageHistory([]);
    setIsLoadingMileage(true);
    try {
      const { balance, history } = await getMemberMileageAction(memberId);
      setMemberMileageBalance(balance);
      setMemberMileageHistory(history);
    } catch {
      showToast('적립금 내역을 불러오지 못했습니다.');
    } finally {
      setIsLoadingMileage(false);
    }
  }

  async function handleAdjustMileage() {
    if (!detailMember) return;
    const amount = Number(mileageAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      showToast('지급/차감 금액을 1 이상의 숫자로 입력해 주세요.');
      return;
    }

    setIsAdjustingMileage(true);
    try {
      const result = await adjustMemberMileageAction(
        detailMember.id,
        amount,
        mileageDirection === '차감',
        mileageReason
      );
      if (result.error) {
        showToast(result.error);
        return;
      }
      showToast(`'${detailMember.name}' 회원의 적립금을 ${amount.toLocaleString('ko-KR')}원 ${mileageDirection}했습니다.`);
      setMileageAmount('');
      setMileageReason('');
      await loadMemberMileage(detailMember.id);
    } catch {
      showToast('처리 중 오류가 발생했습니다. 다시 시도해 주세요.');
    } finally {
      setIsAdjustingMileage(false);
    }
  }

  async function handleIssueCoupon() {
    if (!detailMember || !issueCouponId) return;
    const coupon = couponOptions.find((item) => String(item.id) === issueCouponId);
    if (!coupon) return;

    setIsIssuingCoupon(true);
    try {
      await issueCouponToMemberAction(detailMember.id, coupon.id);
      showToast(`'${detailMember.name}' 회원에게 '${coupon.name}' 쿠폰을 발급했습니다.`);
      setIssueCouponId('');
      await loadMemberCoupons(detailMember.id);
    } catch {
      showToast('쿠폰 발급 중 오류가 발생했습니다. 다시 시도해 주세요.');
    } finally {
      setIsIssuingCoupon(false);
    }
  }

  async function handleStatusSave() {
    if (!detailMember) return;

    if (pendingStatus === detailMember.status) {
      closeDetail();
      return;
    }

    if (pendingStatus !== '정상' && !statusReason.trim()) {
      showToast('정지·탈퇴 사유를 입력해 주세요.');
      return;
    }

    const prevStatus = detailMember.status;
    const prevReason = detailMember.statusReason;
    const nextReason = pendingStatus === '정상' ? null : statusReason.trim();
    setMembers((prev) =>
      prev.map((member) =>
        member.id === detailMember.id
          ? { ...member, status: pendingStatus, statusReason: nextReason }
          : member
      )
    );
    closeDetail();

    const result = await updateMemberStatusAction(detailMember.id, pendingStatus, statusReason);
    if (result.error) {
      setMembers((prev) =>
        prev.map((member) =>
          member.id === detailMember.id
            ? { ...member, status: prevStatus, statusReason: prevReason }
            : member
        )
      );
      showToast(result.error);
      return;
    }
    showToast(`${detailMember.name} 회원의 상태가 '${pendingStatus}'(으)로 변경되었습니다.`);
  }

  return (
    <>
      <AdminPageHeader
        title="회원관리"
        description="가입한 회원 목록을 검색하고 상세 정보, 가입 상태를 관리합니다."
        actions={
          <Button
            variant="outline"
            size="small"
            onClick={() => {
              router.refresh();
              showToast('회원 목록을 새로고침했습니다.');
            }}
          >
            ↻ 새로고침
          </Button>
        }
      />

      <div className="mb-4.25 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <AdminSummaryCard label="전체 회원" value={`${summary.total}명`} />
        <AdminSummaryCard label="정상" value={`${summary.normal}명`} />
        <AdminSummaryCard label="정지" value={`${summary.suspended}명`} tone="warning" />
        <AdminSummaryCard label="탈퇴" value={`${summary.withdrawn}명`} tone="danger" />
      </div>

      <AdminFilterTabs aria-label="회원 상태 필터">
        {STATUS_FILTERS.map((status) => (
          <AdminFilterTab
            key={status}
            active={statusFilter === status}
            onClick={() => applyFilter(() => setStatusFilter(status))}
          >
            {status}
          </AdminFilterTab>
        ))}
      </AdminFilterTabs>

      <AdminToolbar
        left={
          <>
            <AdminSearchInput
              placeholder="이름, 이메일, 휴대폰 번호 검색"
              value={keyword}
              onChange={(event) => applyFilter(() => setKeyword(event.target.value))}
            />
            <AdminSelect
              aria-label="정렬 기준"
              value={sortOption}
              onChange={(event) => setSortOption(event.target.value as SortOption)}
            >
              <option value="latest">최근 가입순</option>
              <option value="oldest">오래된 가입순</option>
              <option value="spent">총 구매액순</option>
            </AdminSelect>
          </>
        }
        right={
          <>
            <Button variant="outline" size="small" onClick={handleReset}>
              필터 초기화
            </Button>
            <Button
              variant="outline"
              size="small"
              onClick={() => showToast('회원 목록 다운로드 기능은 실제 연동 시 제공됩니다.')}
            >
              ↓ 엑셀 다운로드
            </Button>
          </>
        }
      />

      <AdminPanel>
        <AdminListMeta label="회원 목록" count={`총 ${filtered.length}명`} />
        <AdminPanelBody>
          {paged.length === 0 ? (
            <AdminEmptyState>검색 결과가 없습니다.</AdminEmptyState>
          ) : (
            <AdminTable>
              <AdminTableHead>
                <AdminTableRow>
                  <AdminTableHeadCell density="comfortable" className="w-8.75 text-center">
                    <CheckBox aria-label="전체 선택" size="medium" />
                  </AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable">회원정보</AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable">휴대폰</AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable">가입일</AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable">주문/구매액</AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable">최근 로그인</AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable">상태</AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable">관리</AdminTableHeadCell>
                </AdminTableRow>
              </AdminTableHead>
              <AdminTableBody>
                {paged.map((member) => (
                  <AdminTableRow key={member.id}>
                    <AdminTableCell density="comfortable" className="text-center">
                      <CheckBox aria-label={`${member.name} 선택`} size="medium" />
                    </AdminTableCell>
                    <AdminTableCell density="comfortable">
                      <span className="flex flex-col">
                        <span className="font-medium text-gray-800">{member.name}</span>
                        <span className="text-sm text-gray-400">{member.email}</span>
                      </span>
                    </AdminTableCell>
                    <AdminTableCell density="comfortable">{member.phone}</AdminTableCell>
                    <AdminTableCell density="comfortable">{member.createdAt}</AdminTableCell>
                    <AdminTableCell density="comfortable">
                      <span className="flex flex-col">
                        <span className="font-semibold text-gray-800">
                          {formatPrice(member.totalSpent)}
                        </span>
                        <span className="text-sm text-gray-400">{member.orderCount}건</span>
                      </span>
                    </AdminTableCell>
                    <AdminTableCell density="comfortable" className="text-gray-500">
                      {member.lastLoginAt}
                    </AdminTableCell>
                    <AdminTableCell density="comfortable">
                      <StatusBadge tone={STATUS_TONE[member.status]}>{member.status}</StatusBadge>
                    </AdminTableCell>
                    <AdminTableCell density="comfortable">
                      <AdminTableActionButton onClick={() => openDetail(member)}>
                        상세보기
                      </AdminTableActionButton>
                    </AdminTableCell>
                  </AdminTableRow>
                ))}
              </AdminTableBody>
            </AdminTable>
          )}
        </AdminPanelBody>
        <AdminPagination page={safePage} totalPages={totalPages} onPageChange={setPage} />
      </AdminPanel>

      <Dialog
        open={detailMember != null}
        onOpenChange={(open) => {
          if (!open) closeDetail();
        }}
      >
        <DialogContent className="w-full max-w-115">
          {detailMember != null && (
            <>
              <DialogHeader title="회원 상세 정보" description={detailMember.email} />
              <DialogBody>
                <dl className="grid grid-cols-2 gap-x-4 gap-y-3.5 text-sm">
                  <div>
                    <dt className="mb-1 text-sm text-gray-400">이름</dt>
                    <dd className="text-gray-800">{detailMember.name}</dd>
                  </div>
                  <div>
                    <dt className="mb-1 text-sm text-gray-400">휴대폰</dt>
                    <dd className="text-gray-800">{detailMember.phone}</dd>
                  </div>
                  <div>
                    <dt className="mb-1 text-sm text-gray-400">가입일</dt>
                    <dd className="text-gray-800">{detailMember.createdAt}</dd>
                  </div>
                  <div>
                    <dt className="mb-1 text-sm text-gray-400">최근 로그인</dt>
                    <dd className="text-gray-800">{detailMember.lastLoginAt}</dd>
                  </div>
                  <div>
                    <dt className="mb-1 text-sm text-gray-400">주문 수</dt>
                    <dd className="text-gray-800">{detailMember.orderCount}건</dd>
                  </div>
                  <div>
                    <dt className="mb-1 text-sm text-gray-400">총 구매액</dt>
                    <dd className="font-semibold text-gray-800">
                      {formatPrice(detailMember.totalSpent)}
                    </dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="mb-1 text-sm text-gray-400">기본 배송지</dt>
                    <dd className="text-gray-800">
                      {detailMember.defaultAddress ? (
                        <>
                          {detailMember.defaultAddress.recipient} · {detailMember.defaultAddress.phone}
                          <br />
                          {detailMember.defaultAddress.address}
                        </>
                      ) : (
                        <span className="text-gray-400">등록된 배송지가 없습니다.</span>
                      )}
                    </dd>
                  </div>
                </dl>

                <div className="mt-5 rounded-md border border-gray-200 bg-gray-50 px-3.75 py-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700">회원 상태 변경</span>
                    <AdminSelect
                      aria-label="회원 상태 변경"
                      value={pendingStatus}
                      onChange={(event) => setPendingStatus(event.target.value as MemberStatus)}
                    >
                      <option value="정상">정상</option>
                      <option value="정지">정지</option>
                      <option value="탈퇴">탈퇴</option>
                    </AdminSelect>
                  </div>
                  {pendingStatus !== '정상' && (
                    <textarea
                      value={statusReason}
                      onChange={(event) => setStatusReason(event.target.value)}
                      placeholder={`${pendingStatus} 사유를 입력해 주세요.`}
                      rows={2}
                      className="mt-2.5 w-full resize-none rounded-md border border-gray-200 p-2 text-sm focus:border-gray-400 focus:outline-none"
                    />
                  )}
                  {detailMember.status !== '정상' && detailMember.statusReason && (
                    <p className="mt-2.5 text-xs text-gray-400">
                      현재 {detailMember.status} 사유: {detailMember.statusReason}
                    </p>
                  )}
                </div>

                <div className="mt-5">
                  <span className="text-sm font-medium text-gray-700">보유 쿠폰</span>
                  {isLoadingCoupons ? (
                    <p className="mt-2 text-sm text-gray-400">불러오는 중...</p>
                  ) : memberCoupons.length === 0 ? (
                    <p className="mt-2 text-sm text-gray-400">발급된 쿠폰이 없습니다.</p>
                  ) : (
                    <ul className="mt-2 flex flex-col divide-y divide-gray-100 rounded-md border border-gray-200">
                      {memberCoupons.map((coupon) => (
                        <li key={coupon.id} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                          <span className="min-w-0 truncate text-gray-800">{coupon.title}</span>
                          <StatusBadge tone={coupon.status === 'available' ? 'success' : 'neutral'}>
                            {coupon.status === 'available' ? '사용가능' : coupon.note.startsWith('기간만료') ? '기간만료' : '사용완료'}
                          </StatusBadge>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="mt-3 flex items-center gap-2 rounded-md border border-gray-200 bg-gray-50 px-3.75 py-3">
                  <span className="shrink-0 text-sm font-medium text-gray-700">쿠폰 발급</span>
                  <AdminSelect
                    aria-label="발급할 쿠폰 선택"
                    className="flex-1"
                    value={issueCouponId}
                    onChange={(event) => setIssueCouponId(event.target.value)}
                  >
                    <option value="">쿠폰 선택</option>
                    {couponOptions.map((coupon) => (
                      <option key={coupon.id} value={coupon.id}>
                        {coupon.name}
                      </option>
                    ))}
                  </AdminSelect>
                  <Button
                    size="small"
                    variant="outline"
                    disabled={!issueCouponId || isIssuingCoupon}
                    onClick={handleIssueCoupon}
                  >
                    발급
                  </Button>
                </div>

                <div className="mt-5">
                  <span className="text-sm font-medium text-gray-700">
                    적립금 · {formatPrice(memberMileageBalance)}
                  </span>
                  {isLoadingMileage ? (
                    <p className="mt-2 text-sm text-gray-400">불러오는 중...</p>
                  ) : memberMileageHistory.length === 0 ? (
                    <p className="mt-2 text-sm text-gray-400">적립금 내역이 없습니다.</p>
                  ) : (
                    <ul className="mt-2 flex max-h-40 flex-col divide-y divide-gray-100 overflow-y-auto rounded-md border border-gray-200">
                      {memberMileageHistory.map((entry) => (
                        <li key={entry.id} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                          <span className="min-w-0 truncate text-gray-800">
                            {entry.date} · {entry.label}
                          </span>
                          <span
                            className={cn(
                              'shrink-0 font-medium',
                              entry.amount > 0 ? 'text-blue-600' : 'text-red-600'
                            )}
                          >
                            {entry.amount > 0 ? '+' : ''}
                            {entry.amount.toLocaleString('ko-KR')}원
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="mt-3 flex flex-col gap-2 rounded-md border border-gray-200 bg-gray-50 px-3.75 py-3">
                  <span className="text-sm font-medium text-gray-700">적립금 지급/차감</span>
                  <div className="flex items-center gap-2">
                    <AdminSelect
                      aria-label="지급/차감 선택"
                      value={mileageDirection}
                      onChange={(event) => setMileageDirection(event.target.value as '지급' | '차감')}
                    >
                      <option value="지급">지급</option>
                      <option value="차감">차감</option>
                    </AdminSelect>
                    <Input
                      size="small"
                      type="number"
                      min={1}
                      placeholder="금액"
                      value={mileageAmount}
                      onChange={(event) => setMileageAmount(event.target.value)}
                    />
                    <Button
                      size="small"
                      variant="outline"
                      disabled={!mileageAmount || isAdjustingMileage}
                      onClick={handleAdjustMileage}
                    >
                      처리
                    </Button>
                  </div>
                  <Input
                    size="small"
                    placeholder="사유 (예: 이벤트 보상 지급)"
                    value={mileageReason}
                    onChange={(event) => setMileageReason(event.target.value)}
                  />
                </div>
              </DialogBody>
              <DialogFooter>
                <Button variant="outline" onClick={closeDetail}>
                  닫기
                </Button>
                <Button onClick={handleStatusSave}>변경 저장</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

export { MembersPageClient };

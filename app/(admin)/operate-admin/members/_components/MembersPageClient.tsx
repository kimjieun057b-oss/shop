'use client';

import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';

import { Button } from '@/components/common/Button';
import { CheckBox } from '@/components/common/CheckBox';
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
} from '@/components/common/Dialog';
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

import { useAdminToastContext } from '../../_components/admin-toast-context';
import { updateMemberStatusAction } from '../actions';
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
};

function MembersPageClient({ members: initialMembers }: MembersPageClientProps) {
  const router = useRouter();
  const { showToast } = useAdminToastContext();

  const [members, setMembers] = useState<MemberListItem[]>(initialMembers);
  const [keyword, setKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('전체');
  const [sortOption, setSortOption] = useState<SortOption>('latest');
  const [page, setPage] = useState(1);

  const [detailMemberId, setDetailMemberId] = useState<number | null>(null);
  const [pendingStatus, setPendingStatus] = useState<MemberStatus>('정상');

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
  }

  function closeDetail() {
    setDetailMemberId(null);
  }

  async function handleStatusSave() {
    if (!detailMember) return;

    if (pendingStatus === detailMember.status) {
      closeDetail();
      return;
    }

    const prevStatus = detailMember.status;
    setMembers((prev) =>
      prev.map((member) =>
        member.id === detailMember.id ? { ...member, status: pendingStatus } : member
      )
    );
    showToast(`${detailMember.name} 회원의 상태가 '${pendingStatus}'(으)로 변경되었습니다.`);
    closeDetail();

    try {
      await updateMemberStatusAction(detailMember.id, pendingStatus);
    } catch {
      setMembers((prev) =>
        prev.map((member) =>
          member.id === detailMember.id ? { ...member, status: prevStatus } : member
        )
      );
      showToast('상태 변경 중 오류가 발생했습니다. 다시 시도해 주세요.');
    }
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

                <div className="mt-5 flex items-center justify-between rounded-md border border-gray-200 bg-gray-50 px-3.75 py-3">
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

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

import { useAdminToastContext } from '../../../_components/admin-toast-context';
import {
  createCategoryAction,
  deleteCategoryAction,
  setCategoryStatusAction,
  updateCategoryAction,
} from '../actions';
import type { CategoryFormValues, CategoryListItem, CategoryStatus } from './types';

type CategoriesPageClientProps = {
  categories: CategoryListItem[];
};

type StatusFilter = '전체' | CategoryStatus;

const STATUS_FILTERS: StatusFilter[] = ['전체', '사용', '숨김'];

const STATUS_TONE: Record<CategoryStatus, StatusBadgeTone> = {
  사용: 'success',
  숨김: 'neutral',
};

const EMPTY_FORM: CategoryFormValues = {
  name: '',
  sortOrder: '',
  status: '사용',
};

function CategoriesPageClient({ categories: initialCategories }: CategoriesPageClientProps) {
  const router = useRouter();
  const { showToast } = useAdminToastContext();

  const [categories, setCategories] = useState<CategoryListItem[]>(initialCategories);

  useEffect(() => {
    setCategories(initialCategories);
  }, [initialCategories]);
  const [keyword, setKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('전체');

  const [editTargetId, setEditTargetId] = useState<number | null>(null);
  const [form, setForm] = useState<CategoryFormValues>(EMPTY_FORM);
  const [isFormOpen, setFormOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);

  const editTarget = categories.find((category) => category.id === editTargetId) ?? null;
  const deleteTarget = categories.find((category) => category.id === deleteTargetId) ?? null;

  const filtered = useMemo(() => {
    const term = keyword.trim().toLowerCase();
    return categories
      .filter((category) => {
        if (statusFilter !== '전체' && category.status !== statusFilter) return false;
        if (term && !category.name.toLowerCase().includes(term)) return false;
        return true;
      })
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }, [categories, keyword, statusFilter]);

  function openCreateForm() {
    const nextSortOrder = categories.reduce((max, category) => Math.max(max, category.sortOrder), 0) + 1;
    setEditTargetId(null);
    setForm({ ...EMPTY_FORM, sortOrder: String(nextSortOrder) });
    setFormOpen(true);
  }

  function openEditForm(category: CategoryListItem) {
    setEditTargetId(category.id);
    setForm({
      name: category.name,
      sortOrder: String(category.sortOrder),
      status: category.status,
    });
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditTargetId(null);
  }

  async function handleSubmitForm() {
    const name = form.name.trim();
    const sortOrder = Number(form.sortOrder);

    if (!name) {
      showToast('카테고리명을 입력해 주세요.');
      return;
    }
    if (!Number.isFinite(sortOrder) || sortOrder <= 0) {
      showToast('노출 순서는 1 이상의 숫자로 입력해 주세요.');
      return;
    }
    if (
      categories.some(
        (category) => category.id !== editTargetId && category.name === name
      )
    ) {
      showToast('이미 등록된 카테고리명입니다.');
      return;
    }

    const values: CategoryFormValues = { name, sortOrder: form.sortOrder, status: form.status };

    try {
      if (editTargetId == null) {
        const id = await createCategoryAction(values);
        setCategories((prev) => [...prev, { id, name, sortOrder, status: form.status, productCount: 0 }]);
        showToast(`'${name}' 카테고리가 등록되었습니다.`);
      } else {
        await updateCategoryAction(editTargetId, values);
        setCategories((prev) =>
          prev.map((category) =>
            category.id === editTargetId ? { ...category, name, sortOrder, status: form.status } : category
          )
        );
        showToast(`'${name}' 카테고리가 수정되었습니다.`);
      }
      router.refresh();
      closeForm();
    } catch {
      showToast('저장 중 오류가 발생했습니다. 다시 시도해 주세요.');
    }
  }

  async function handleToggleStatus(category: CategoryListItem) {
    const nextStatus: CategoryStatus = category.status === '사용' ? '숨김' : '사용';
    setCategories((prev) =>
      prev.map((item) => (item.id === category.id ? { ...item, status: nextStatus } : item))
    );
    showToast(
      nextStatus === '사용'
        ? `'${category.name}' 카테고리가 사용 처리되었습니다.`
        : `'${category.name}' 카테고리가 숨김 처리되었습니다.`
    );

    try {
      await setCategoryStatusAction(category.id, nextStatus);
    } catch {
      setCategories((prev) =>
        prev.map((item) => (item.id === category.id ? { ...item, status: category.status } : item))
      );
      showToast('처리 중 오류가 발생했습니다. 다시 시도해 주세요.');
    }
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget) return;
    if (deleteTarget.productCount > 0) {
      showToast('등록된 상품이 있는 카테고리는 삭제할 수 없습니다.');
      setDeleteTargetId(null);
      return;
    }
    const target = deleteTarget;
    setCategories((prev) => prev.filter((category) => category.id !== target.id));
    showToast(`'${target.name}' 카테고리가 삭제되었습니다.`);
    setDeleteTargetId(null);

    try {
      await deleteCategoryAction(target.id);
    } catch {
      setCategories((prev) => [...prev, target]);
      showToast('삭제 중 오류가 발생했습니다. 다시 시도해 주세요.');
    }
  }

  return (
    <>
      <AdminPageHeader
        title="카테고리 관리"
        description="상품에 연결되는 카테고리를 등록하고 노출 순서·사용 여부를 관리합니다."
        actions={
          <Button size="small" onClick={openCreateForm}>
            + 카테고리 등록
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
          placeholder="카테고리명 검색"
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
        />
      </div>

      <AdminPanel>
        <AdminListMeta label="카테고리 목록" count={`총 ${filtered.length}건`} />
        <AdminPanelBody>
          {filtered.length === 0 ? (
            <AdminEmptyState>조건에 맞는 카테고리가 없습니다.</AdminEmptyState>
          ) : (
            <AdminTable>
              <AdminTableHead>
                <AdminTableRow>
                  <AdminTableHeadCell density="comfortable" className="w-15.5">
                    순서
                  </AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable">카테고리명</AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable">등록 상품수</AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable">상태</AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable">관리</AdminTableHeadCell>
                </AdminTableRow>
              </AdminTableHead>
              <AdminTableBody>
                {filtered.map((category) => (
                  <AdminTableRow key={category.id}>
                    <AdminTableCell density="comfortable" className="text-gray-500">
                      {category.sortOrder}
                    </AdminTableCell>
                    <AdminTableCell density="comfortable" className="font-medium text-gray-800">
                      {category.name}
                    </AdminTableCell>
                    <AdminTableCell density="comfortable">{category.productCount}개</AdminTableCell>
                    <AdminTableCell density="comfortable">
                      <StatusBadge tone={STATUS_TONE[category.status]}>{category.status}</StatusBadge>
                    </AdminTableCell>
                    <AdminTableCell density="comfortable">
                      <div className="flex items-center gap-1.5">
                        <AdminTableActionButton onClick={() => openEditForm(category)}>
                          수정
                        </AdminTableActionButton>
                        <AdminTableActionButton onClick={() => handleToggleStatus(category)}>
                          {category.status === '사용' ? '숨김 처리' : '사용 처리'}
                        </AdminTableActionButton>
                        <AdminTableActionButton
                          disabled={category.productCount > 0}
                          title={
                            category.productCount > 0
                              ? '등록된 상품이 있어 삭제할 수 없습니다.'
                              : undefined
                          }
                          onClick={() => setDeleteTargetId(category.id)}
                        >
                          삭제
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
        <DialogContent className="w-full max-w-105">
          <DialogHeader
            title={editTarget ? '카테고리 수정' : '카테고리 등록'}
            description="상품 목록·등록 폼의 카테고리 선택지에 함께 반영됩니다."
          />
          <DialogBody>
            <div className="flex flex-col gap-4">
              <AdminFormField label="카테고리명" required>
                <Input
                  size="small"
                  placeholder="예) 러닝화"
                  value={form.name}
                  onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
                />
              </AdminFormField>
              <AdminFormGrid>
                <AdminFormField label="노출 순서" required hint="숫자가 작을수록 먼저 노출됩니다.">
                  <Input
                    size="small"
                    type="number"
                    min={1}
                    value={form.sortOrder}
                    onChange={(event) =>
                      setForm((prev) => ({ ...prev, sortOrder: event.target.value }))
                    }
                  />
                </AdminFormField>
                <div className="flex items-end pb-1.5">
                  <Toggle
                    label="사용"
                    checked={form.status === '사용'}
                    onCheckedChange={(checked) =>
                      setForm((prev) => ({ ...prev, status: checked ? '사용' : '숨김' }))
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
        open={deleteTarget != null}
        onOpenChange={(open) => {
          if (!open) setDeleteTargetId(null);
        }}
      >
        <DialogContent className="w-full max-w-95">
          <DialogHeader
            title="카테고리를 삭제할까요?"
            description={
              deleteTarget
                ? deleteTarget.productCount > 0
                  ? `'${deleteTarget.name}' 카테고리에 등록된 상품이 ${deleteTarget.productCount}개 있어 삭제할 수 없습니다.`
                  : `'${deleteTarget.name}' 카테고리가 삭제되며 되돌릴 수 없습니다.`
                : undefined
            }
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTargetId(null)}>
              취소
            </Button>
            <Button onClick={handleDeleteConfirm} disabled={(deleteTarget?.productCount ?? 0) > 0}>
              삭제
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export { CategoriesPageClient };

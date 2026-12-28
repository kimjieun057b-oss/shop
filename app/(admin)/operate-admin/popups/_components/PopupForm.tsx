'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Button } from '@/components/common/Button';
import { FileUpload, FileUploadItem } from '@/components/common/FileUpload';
import { Input } from '@/components/common/Input';
import { Toggle } from '@/components/common/Toggle';
import {
  AdminFormActions,
  AdminFormField,
  AdminFormGrid,
  AdminFormSection,
  AdminPageHeader,
} from '@/components/domain/admin';

import { useAdminToastContext } from '../../_components/admin-toast-context';
import { POPUPS_PATH } from '../../_components/nav-config';
import { createPopupAction, updatePopupAction } from '../actions';
import type { PopupFormValues } from './types';
import Image from 'next/image';

const EMPTY_FORM: PopupFormValues = {
  title: '',
  imageFileName: '',
  linkUrl: '',
  startDate: '',
  endDate: '',
  isActive: true,
  sortOrder: '1',
};

type PopupFormProps = {
  mode: 'create' | 'edit';
  popupId?: number;
  initialValues?: PopupFormValues;
};

function PopupForm({ mode, popupId, initialValues }: PopupFormProps) {
  const router = useRouter();
  const { showToast } = useAdminToastContext();
  const [values, setValues] = useState<PopupFormValues>(initialValues ?? EMPTY_FORM);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit() {
    const title = values.title.trim();

    if (!title) {
      showToast('팝업 제목을 입력해 주세요.');
      return;
    }
    if (!values.startDate.trim() || !values.endDate.trim()) {
      showToast('노출기간을 입력해 주세요.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (mode === 'create') {
        await createPopupAction(values, imageFile);
      } else if (popupId != null) {
        await updatePopupAction(popupId, values, imageFile);
      }
      showToast(mode === 'create' ? '팝업이 등록되었습니다.' : '팝업이 수정되었습니다.');
      router.push(POPUPS_PATH);
      router.refresh();
    } catch {
      showToast('저장 중 오류가 발생했습니다. 다시 시도해 주세요.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <AdminPageHeader
        title={mode === 'create' ? '팝업 등록' : '팝업 수정'}
        description="쇼핑몰 접속 시 노출되는 레이어 팝업의 이미지와 노출 조건을 설정합니다."
        actions={
          <Button
            variant="outline"
            size="small"
            nativeButton={false}
            render={<Link href={POPUPS_PATH} />}
          >
            ← 목록으로
          </Button>
        }
      />

      <AdminFormSection title="기본 정보" description="관리용 제목과 클릭 시 이동할 링크를 입력합니다.">
        <div className="flex flex-col gap-4.5">
          <AdminFormField label="제목" required hint="쇼핑몰에는 노출되지 않는 관리용 명칭입니다.">
            <Input
              size="small"
              placeholder="예) 12월 윈터세일 팝업"
              value={values.title}
              onChange={(event) =>
                setValues((prev) => ({ ...prev, title: event.target.value }))
              }
            />
          </AdminFormField>

          <AdminFormField label="연결 링크" hint="클릭 시 이동할 주소입니다. 비워 두면 이동하지 않습니다.">
            <Input
              size="small"
              placeholder="예) /event/winter-sale"
              value={values.linkUrl}
              onChange={(event) =>
                setValues((prev) => ({ ...prev, linkUrl: event.target.value }))
              }
            />
          </AdminFormField>
        </div>
      </AdminFormSection>

      <AdminFormSection title="노출 설정" description="팝업이 노출되는 기간과 순서, 노출 여부를 설정합니다.">
        <div className="flex flex-col gap-4.5">
          <AdminFormGrid>
            <AdminFormField label="노출 시작일" required hint="YYYY-MM-DD 형식으로 입력하세요.">
              <Input
                size="small"
                placeholder="2026-12-01"
                value={values.startDate}
                onChange={(event) =>
                  setValues((prev) => ({ ...prev, startDate: event.target.value }))
                }
              />
            </AdminFormField>
            <AdminFormField label="노출 종료일" required hint="YYYY-MM-DD 형식으로 입력하세요.">
              <Input
                size="small"
                placeholder="2026-12-31"
                value={values.endDate}
                onChange={(event) =>
                  setValues((prev) => ({ ...prev, endDate: event.target.value }))
                }
              />
            </AdminFormField>
          </AdminFormGrid>

          <AdminFormField
            label="노출 순서"
            hint="숫자가 작을수록 먼저 노출됩니다. 동시에 여러 팝업이 노출될 때 기준이 됩니다."
          >
            <Input
              size="small"
              type="number"
              className="w-30"
              value={values.sortOrder}
              onChange={(event) =>
                setValues((prev) => ({ ...prev, sortOrder: event.target.value }))
              }
            />
          </AdminFormField>

          <div className="border-t border-gray-100 pt-4">
            <Toggle
              label="노출중"
              checked={values.isActive}
              onCheckedChange={(checked) =>
                setValues((prev) => ({ ...prev, isActive: checked }))
              }
            />
          </div>
        </div>
      </AdminFormSection>

      <AdminFormSection title="팝업 이미지" description="팝업 레이어에 노출될 이미지를 등록합니다.">
        {values.imageFileName ? (
          <FileUploadItem
            label={values.imageFileName}
            onRemove={() => {
              setImageFile(null);
              setValues((prev) => ({ ...prev, imageFileName: '' }));
            }}
          />
        ) : values.imagePreviewUrl ? (
          <div className="flex items-center gap-3 rounded-md border border-gray-200 bg-white px-4 py-2.5">
            <Image
              src={values.imagePreviewUrl}
              alt="현재 등록된 팝업 이미지"
              width={44}
              height={44}
              className="size-11 shrink-0 rounded object-cover"
            />
            <span className="min-w-0 flex-1 truncate text-sm text-gray-700">현재 등록된 이미지</span>
            <button
              type="button"
              onClick={() => setValues((prev) => ({ ...prev, imagePreviewUrl: '' }))}
              className="inline-flex shrink-0 cursor-pointer items-center text-sm text-gray-600"
            >
              삭제
            </button>
          </div>
        ) : (
          <FileUpload
            title="이미지를 올리거나 클릭해서 선택하세요"
            description="JPG, PNG / 최대 10MB"
            accept="image/*"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) {
                setImageFile(file);
                setValues((prev) => ({ ...prev, imageFileName: file.name }));
              }
            }}
          />
        )}
      </AdminFormSection>

      <AdminFormActions>
        <Button variant="outline" nativeButton={false} render={<Link href={POPUPS_PATH} />}>
          취소
        </Button>
        <Button onClick={handleSubmit} disabled={isSubmitting}>
          {mode === 'create' ? '등록' : '수정 저장'}
        </Button>
      </AdminFormActions>
    </>
  );
}

export { PopupForm };

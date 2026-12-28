'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Button } from '@/components/common/Button';
import { FileUpload, FileUploadItem } from '@/components/common/FileUpload';
import { Input } from '@/components/common/Input';
import { Textarea } from '@/components/common/Textarea';
import { Toggle } from '@/components/common/Toggle';
import {
  AdminFormActions,
  AdminFormField,
  AdminFormGrid,
  AdminFormSection,
  AdminPageHeader,
} from '@/components/domain/admin';

import { useAdminToastContext } from '../../_components/admin-toast-context';
import { EVENTS_PATH } from '../../_components/nav-config';
import { createEventAction, updateEventAction } from '../actions';
import type { EventFormValues } from './types';
import Image from 'next/image';

const EMPTY_FORM: EventFormValues = {
  title: '',
  thumbnailFileName: '',
  content: '',
  startDate: '',
  endDate: '',
  isVisible: true,
};

type EventFormProps = {
  mode: 'create' | 'edit';
  eventId?: number;
  initialValues?: EventFormValues;
};

function EventForm({ mode, eventId, initialValues }: EventFormProps) {
  const router = useRouter();
  const { showToast } = useAdminToastContext();
  const [values, setValues] = useState<EventFormValues>(initialValues ?? EMPTY_FORM);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit() {
    const title = values.title.trim();
    const content = values.content.trim();

    if (!title || !content) {
      showToast('제목과 내용을 모두 입력해 주세요.');
      return;
    }
    if (!values.startDate.trim() || !values.endDate.trim()) {
      showToast('진행기간을 입력해 주세요.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (mode === 'create') {
        await createEventAction(values, thumbnailFile);
      } else if (eventId != null) {
        await updateEventAction(eventId, values, thumbnailFile);
      }
      showToast(mode === 'create' ? '이벤트가 등록되었습니다.' : '이벤트가 수정되었습니다.');
      router.push(EVENTS_PATH);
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
        title={mode === 'create' ? '이벤트 등록' : '이벤트 수정'}
        description="쇼핑몰에 노출되는 이벤트의 제목, 기간, 상세 내용을 작성합니다."
        actions={
          <Button
            variant="outline"
            size="small"
            nativeButton={false}
            render={<Link href={EVENTS_PATH} />}
          >
            ← 목록으로
          </Button>
        }
      />

      <AdminFormSection title="기본 정보" description="이벤트 제목과 진행기간, 노출 여부를 입력합니다.">
        <div className="flex flex-col gap-4.5">
          <AdminFormField label="제목" required>
            <Input
              size="small"
              placeholder="이벤트 제목을 입력하세요"
              value={values.title}
              onChange={(event) =>
                setValues((prev) => ({ ...prev, title: event.target.value }))
              }
            />
          </AdminFormField>

          <AdminFormGrid>
            <AdminFormField label="진행 시작일" required hint="YYYY-MM-DD 형식으로 입력하세요.">
              <Input
                size="small"
                placeholder="2026-12-01"
                value={values.startDate}
                onChange={(event) =>
                  setValues((prev) => ({ ...prev, startDate: event.target.value }))
                }
              />
            </AdminFormField>
            <AdminFormField label="진행 종료일" required hint="YYYY-MM-DD 형식으로 입력하세요.">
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

          <div className="border-t border-gray-100 pt-4">
            <Toggle
              label="노출중"
              checked={values.isVisible}
              onCheckedChange={(checked) =>
                setValues((prev) => ({ ...prev, isVisible: checked }))
              }
            />
          </div>
        </div>
      </AdminFormSection>

      <AdminFormSection title="썸네일 이미지" description="목록·배너에 노출될 대표 이미지를 등록합니다.">
        {values.thumbnailFileName ? (
          <FileUploadItem
            label={values.thumbnailFileName}
            onRemove={() => {
              setThumbnailFile(null);
              setValues((prev) => ({ ...prev, thumbnailFileName: '' }));
            }}
          />
        ) : values.thumbnailPreviewUrl ? (
          <div className="flex items-center gap-3 rounded-md border border-gray-200 bg-white px-4 py-2.5">
            <Image
              src={values.thumbnailPreviewUrl}
              alt="현재 등록된 이벤트 이미지"
              width={44}
              height={44}
              className="size-11 shrink-0 rounded object-cover"
            />
            <span className="min-w-0 flex-1 truncate text-sm text-gray-700">현재 등록된 이미지</span>
            <button
              type="button"
              onClick={() => setValues((prev) => ({ ...prev, thumbnailPreviewUrl: '' }))}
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
                setThumbnailFile(file);
                setValues((prev) => ({ ...prev, thumbnailFileName: file.name }));
              }
            }}
          />
        )}
      </AdminFormSection>

      <AdminFormSection title="상세 내용" description="이벤트 상세 페이지에 노출될 본문을 입력합니다.">
        <AdminFormField label="내용" required>
          <Textarea
            size="small"
            className="min-h-45"
            placeholder="이벤트 상세 내용을 입력하세요"
            value={values.content}
            onChange={(event) =>
              setValues((prev) => ({ ...prev, content: event.target.value }))
            }
          />
        </AdminFormField>
      </AdminFormSection>

      <AdminFormActions>
        <Button variant="outline" nativeButton={false} render={<Link href={EVENTS_PATH} />}>
          취소
        </Button>
        <Button onClick={handleSubmit} disabled={isSubmitting}>
          {mode === 'create' ? '등록' : '수정 저장'}
        </Button>
      </AdminFormActions>
    </>
  );
}

export { EventForm };

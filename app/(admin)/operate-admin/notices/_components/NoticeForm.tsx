'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Button } from '@/components/common/Button';
import { CheckBox } from '@/components/common/CheckBox';
import { Input } from '@/components/common/Input';
import { Textarea } from '@/components/common/Textarea';
import {
  AdminFormActions,
  AdminFormField,
  AdminFormSection,
  AdminPageHeader,
} from '@/components/domain/admin';

import { useAdminToastContext } from '../../_components/admin-toast-context';
import { NOTICES_PATH } from '../../_components/nav-config';
import { createNoticeAction, updateNoticeAction } from '../actions';
import type { NoticeFormValues } from './types';

const EMPTY_FORM: NoticeFormValues = { title: '', content: '', isPinned: false };

type NoticeFormProps = {
  mode: 'create' | 'edit';
  noticeId?: number;
  initialValues?: NoticeFormValues;
};

function NoticeForm({ mode, noticeId, initialValues }: NoticeFormProps) {
  const router = useRouter();
  const { showToast } = useAdminToastContext();
  const [values, setValues] = useState<NoticeFormValues>(initialValues ?? EMPTY_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit() {
    const title = values.title.trim();
    const content = values.content.trim();

    if (!title || !content) {
      showToast('제목과 내용을 모두 입력해 주세요.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (mode === 'create') {
        await createNoticeAction(values);
      } else if (noticeId != null) {
        await updateNoticeAction(noticeId, values);
      }
      showToast(mode === 'create' ? '공지사항이 등록되었습니다.' : '공지사항이 수정되었습니다.');
      router.push(NOTICES_PATH);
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
        title={mode === 'create' ? '공지사항 등록' : '공지사항 수정'}
        description="쇼핑몰에 노출되는 공지사항의 제목과 본문을 작성합니다."
        actions={
          <Button
            variant="outline"
            size="small"
            nativeButton={false}
            render={<Link href={NOTICES_PATH} />}
          >
            ← 목록으로
          </Button>
        }
      />

      <AdminFormSection
        title="공지 내용"
        description="방문자에게 노출되는 제목과 본문, 상단 고정 여부를 입력합니다."
      >
        <div className="flex flex-col gap-4.5">
          <AdminFormField label="제목" required>
            <Input
              size="small"
              placeholder="공지 제목을 입력하세요"
              value={values.title}
              onChange={(event) =>
                setValues((prev) => ({ ...prev, title: event.target.value }))
              }
            />
          </AdminFormField>

          <AdminFormField label="내용" required>
            <Textarea
              size="small"
              className="min-h-45"
              placeholder="공지 내용을 입력하세요"
              value={values.content}
              onChange={(event) =>
                setValues((prev) => ({ ...prev, content: event.target.value }))
              }
            />
          </AdminFormField>

          <CheckBox
            size="medium"
            label="상단에 고정"
            description="선택하면 목록 상단에 항상 노출됩니다."
            checked={values.isPinned}
            onCheckedChange={(checked) =>
              setValues((prev) => ({ ...prev, isPinned: checked }))
            }
          />
        </div>
      </AdminFormSection>

      <AdminFormActions>
        <Button variant="outline" nativeButton={false} render={<Link href={NOTICES_PATH} />}>
          취소
        </Button>
        <Button onClick={handleSubmit} disabled={isSubmitting}>
          {mode === 'create' ? '등록' : '수정 저장'}
        </Button>
      </AdminFormActions>
    </>
  );
}

export { NoticeForm };

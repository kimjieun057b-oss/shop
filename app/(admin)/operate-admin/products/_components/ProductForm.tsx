'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Button } from '@/components/common/Button';
import { CheckBox } from '@/components/common/CheckBox';
import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownTrigger,
  DropdownValue,
} from '@/components/common/Dropdown';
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
  AdminTableActionButton,
} from '@/components/domain/admin';

import { useAdminToastContext } from '../../_components/admin-toast-context';
import { PRODUCTS_PATH } from '../../_components/nav-config';
import { createProductAction, updateProductAction } from '../actions';
import { GENDER_LABEL } from './constants';
import type { CategoryOption, ProductFormValues, ProductGender, ProductOptionDraft } from './types';
import Image from 'next/image';

let optionDraftSeq = 0;
function createEmptyOption(): ProductOptionDraft {
  optionDraftSeq += 1;
  return { draftId: `draft-${optionDraftSeq}`, color: '', size: '', stock: '', additionalPrice: '0' };
}

function createEmptyForm(): ProductFormValues {
  return {
    name: '',
    sku: '',
    brand: '',
    gender: '',
    categoryId: '',
    description: '',
    material: '',
    price: '',
    discountPrice: '',
    discountRate: '',
    status: '진열',
    isNew: false,
    isBest: false,
    thumbnailFileName: '',
    options: [createEmptyOption()],
  };
}

type ProductFormProps = {
  mode: 'create' | 'edit';
  productId?: number;
  categories: CategoryOption[];
  initialValues?: ProductFormValues;
};

function ProductForm({ mode, productId, categories, initialValues }: ProductFormProps) {
  const router = useRouter();
  const { showToast } = useAdminToastContext();
  const [values, setValues] = useState<ProductFormValues>(initialValues ?? createEmptyForm);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateOption(draftId: string, patch: Partial<ProductOptionDraft>) {
    setValues((prev) => ({
      ...prev,
      options: prev.options.map((option) =>
        option.draftId === draftId ? { ...option, ...patch } : option
      ),
    }));
  }

  function addOption() {
    setValues((prev) => ({ ...prev, options: [...prev.options, createEmptyOption()] }));
  }

  function removeOption(draftId: string) {
    setValues((prev) => {
      if (prev.options.length <= 1) return prev;
      return { ...prev, options: prev.options.filter((option) => option.draftId !== draftId) };
    });
  }

  async function handleSubmit() {
    if (!values.name.trim() || !values.sku.trim() || !values.brand.trim()) {
      showToast('상품명, SKU, 브랜드를 입력해 주세요.');
      return;
    }
    if (!values.gender) {
      showToast('성별을 선택해 주세요.');
      return;
    }
    if (values.categoryId === '') {
      showToast('카테고리를 선택해 주세요.');
      return;
    }
    if (!values.price.trim()) {
      showToast('판매가를 입력해 주세요.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (mode === 'create') {
        await createProductAction(values, thumbnailFile);
      } else if (productId != null) {
        await updateProductAction(productId, values, thumbnailFile);
      }
      showToast(mode === 'create' ? '상품이 등록되었습니다.' : '상품이 수정되었습니다.');
      router.push(PRODUCTS_PATH);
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
        title={mode === 'create' ? '상품 등록' : '상품 수정'}
        description={
          mode === 'create'
            ? '쇼핑몰에 노출할 상품 정보와 가격, 옵션을 입력합니다.'
            : '등록된 상품 정보와 가격, 옵션을 수정합니다.'
        }
        actions={
          <Button
            variant="outline"
            size="small"
            nativeButton={false}
            render={<Link href={PRODUCTS_PATH} />}
          >
            ← 목록으로
          </Button>
        }
      />

      <AdminFormSection title="기본 정보" description="상품명과 분류 정보를 입력합니다.">
        <div className="flex flex-col gap-4.5">
          <AdminFormGrid>
            <AdminFormField label="상품명" required>
              <Input
                size="small"
                placeholder="예) 베이직 라운드 니트"
                value={values.name}
                onChange={(event) =>
                  setValues((prev) => ({ ...prev, name: event.target.value }))
                }
              />
            </AdminFormField>
            <AdminFormField label="SKU" required>
              <Input
                size="small"
                placeholder="예) SHOE-00025"
                value={values.sku}
                onChange={(event) =>
                  setValues((prev) => ({ ...prev, sku: event.target.value }))
                }
              />
            </AdminFormField>
          </AdminFormGrid>

          <AdminFormGrid>
            <AdminFormField label="브랜드" required>
              <Input
                size="small"
                placeholder="예) 그라운드제로"
                value={values.brand}
                onChange={(event) =>
                  setValues((prev) => ({ ...prev, brand: event.target.value }))
                }
              />
            </AdminFormField>
            <AdminFormField label="소재">
              <Input
                size="small"
                placeholder="예) 스웨이드"
                value={values.material}
                onChange={(event) =>
                  setValues((prev) => ({ ...prev, material: event.target.value }))
                }
              />
            </AdminFormField>
          </AdminFormGrid>

          <AdminFormGrid>
            {/* INDUSTRY-SPECIFIC: 신발/의류 전용 성별 구분. 다른 업종으로 교체 시 이 필드를 정리 */}
            <AdminFormField label="성별" required>
              <Dropdown
                value={values.gender || null}
                onValueChange={(value) =>
                  setValues((prev) => ({ ...prev, gender: (value ?? '') as ProductGender | '' }))
                }
              >
                <DropdownTrigger className="w-full">
                  <DropdownValue placeholder="성별 선택">
                    {(value: ProductGender | null) => (value ? GENDER_LABEL[value] : '성별 선택')}
                  </DropdownValue>
                </DropdownTrigger>
                <DropdownContent>
                  {Object.entries(GENDER_LABEL).map(([value, label]) => (
                    <DropdownItem key={value} value={value}>
                      {label}
                    </DropdownItem>
                  ))}
                </DropdownContent>
              </Dropdown>
            </AdminFormField>

            <AdminFormField label="카테고리" required>
              <Dropdown
                value={values.categoryId === '' ? null : values.categoryId}
                onValueChange={(value) =>
                  setValues((prev) => ({ ...prev, categoryId: value ?? '' }))
                }
              >
                <DropdownTrigger className="w-full">
                  <DropdownValue placeholder="카테고리 선택">
                    {(value: number | null) =>
                      categories.find((category) => category.id === value)?.name ?? '카테고리 선택'
                    }
                  </DropdownValue>
                </DropdownTrigger>
                <DropdownContent>
                  {categories.map((category) => (
                    <DropdownItem key={category.id} value={category.id}>
                      {category.name}
                    </DropdownItem>
                  ))}
                </DropdownContent>
              </Dropdown>
            </AdminFormField>
          </AdminFormGrid>

          <AdminFormField label="상품 설명">
            <Textarea
              size="small"
              placeholder="상품의 특징을 입력하세요"
              value={values.description}
              onChange={(event) =>
                setValues((prev) => ({ ...prev, description: event.target.value }))
              }
            />
          </AdminFormField>
        </div>
      </AdminFormSection>

      <AdminFormSection title="가격 및 진열" description="판매가와 진열 상태, 노출 태그를 설정합니다.">
        <div className="flex flex-col gap-4.5">
          <AdminFormGrid className="sm:grid-cols-3">
            <AdminFormField label="판매가" required>
              <Input
                size="small"
                type="number"
                placeholder="0"
                value={values.price}
                onChange={(event) =>
                  setValues((prev) => ({ ...prev, price: event.target.value }))
                }
              />
            </AdminFormField>
            <AdminFormField label="할인가" hint="할인하지 않으면 비워 두세요.">
              <Input
                size="small"
                type="number"
                placeholder="0"
                value={values.discountPrice}
                onChange={(event) =>
                  setValues((prev) => ({ ...prev, discountPrice: event.target.value }))
                }
              />
            </AdminFormField>
            <AdminFormField label="할인율(%)">
              <Input
                size="small"
                type="number"
                placeholder="0"
                value={values.discountRate}
                onChange={(event) =>
                  setValues((prev) => ({ ...prev, discountRate: event.target.value }))
                }
              />
            </AdminFormField>
          </AdminFormGrid>

          <div className="flex flex-wrap items-center gap-6 border-t border-gray-100 pt-4">
            <Toggle
              label="진열중"
              checked={values.status === '진열'}
              onCheckedChange={(checked) =>
                setValues((prev) => ({ ...prev, status: checked ? '진열' : '숨김' }))
              }
            />
            <CheckBox
              label="신상품으로 등록"
              checked={values.isNew}
              onCheckedChange={(checked) => setValues((prev) => ({ ...prev, isNew: checked }))}
            />
            <CheckBox
              label="베스트 상품으로 등록"
              checked={values.isBest}
              onCheckedChange={(checked) => setValues((prev) => ({ ...prev, isBest: checked }))}
            />
          </div>
        </div>
      </AdminFormSection>

      <AdminFormSection title="상품 이미지" description="목록·상세에 노출될 대표 이미지를 등록합니다.">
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
              alt="현재 등록된 상품 이미지"
              width={44}
              height={44}
              className="size-11 shrink-0 rounded object-cover"
            />
            <span className="min-w-0 flex-1 truncate text-sm text-gray-700">
              현재 등록된 이미지
            </span>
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

      {/* INDUSTRY-SPECIFIC: 색상/사이즈 2축 옵션 구조. 다른 업종은 옵션 축 구성이 달라질 수 있음 */}
      <AdminFormSection title="옵션 / 재고" description="색상·사이즈별 재고와 추가 금액을 입력합니다.">
        <div className="flex flex-col gap-2.5">
          <div className="hidden grid-cols-[1fr_1fr_1fr_1fr_auto] gap-2.5 px-0.5 text-sm text-gray-400 sm:grid">
            <span>색상</span>
            <span>사이즈</span>
            <span>재고</span>
            <span>추가금액</span>
            <span aria-hidden />
          </div>
          {values.options.map((option) => (
            <div
              key={option.draftId}
              className="grid grid-cols-2 gap-2.5 sm:grid-cols-[1fr_1fr_1fr_1fr_auto] sm:items-center"
            >
              <Input
                size="small"
                placeholder="색상"
                value={option.color}
                onChange={(event) => updateOption(option.draftId, { color: event.target.value })}
              />
              <Input
                size="small"
                placeholder="사이즈"
                value={option.size}
                onChange={(event) => updateOption(option.draftId, { size: event.target.value })}
              />
              <Input
                size="small"
                type="number"
                placeholder="재고"
                value={option.stock}
                onChange={(event) => updateOption(option.draftId, { stock: event.target.value })}
              />
              <Input
                size="small"
                type="number"
                placeholder="추가금액"
                value={option.additionalPrice}
                onChange={(event) =>
                  updateOption(option.draftId, { additionalPrice: event.target.value })
                }
              />
              <AdminTableActionButton
                type="button"
                disabled={values.options.length <= 1}
                onClick={() => removeOption(option.draftId)}
              >
                삭제
              </AdminTableActionButton>
            </div>
          ))}
          <Button variant="outline" size="small" className="self-start" onClick={addOption}>
            + 옵션 추가
          </Button>
        </div>
      </AdminFormSection>

      <AdminFormActions>
        <Button variant="outline" nativeButton={false} render={<Link href={PRODUCTS_PATH} />}>
          취소
        </Button>
        <Button onClick={handleSubmit} disabled={isSubmitting}>
          {mode === 'create' ? '등록' : '수정 저장'}
        </Button>
      </AdminFormActions>
    </>
  );
}

export { ProductForm };

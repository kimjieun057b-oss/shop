import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

// 등록/수정 폼 페이지(상품 등록, 공지사항 등록·수정 등) 전용 공통 레이아웃.
// AdminPanel과 같은 카드 외곽(테두리/모서리/배경)을 쓰되, 헤더에 description 한 줄을
// 더 둘 수 있어 폼 섹션 설명에 적합하다.
type AdminFormSectionProps = {
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  className?: string;
};

function AdminFormSection({
  title,
  description,
  children,
  className,
}: AdminFormSectionProps) {
  return (
    <section
      data-slot="admin-form-section"
      className={cn('mb-4 rounded-md border border-gray-200 bg-white', className)}
    >
      <div className="flex flex-col gap-0.5 border-b border-gray-200 px-4.5 py-3.75">
        <h2 className="text-[14px] font-bold tracking-tight text-gray-900">{title}</h2>
        {description != null && (
          <p className="text-[11px] text-gray-400">{description}</p>
        )}
      </div>
      <div className="p-4.5">{children}</div>
    </section>
  );
}

// 필드를 반응형 2열로 배치하는 그리드. 한 필드를 폭 전체로 쓰려면 className="sm:col-span-2".
function AdminFormGrid({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      data-slot="admin-form-grid"
      className={cn('grid grid-cols-1 gap-4 sm:grid-cols-2', className)}
    >
      {children}
    </div>
  );
}

type AdminFormFieldProps = {
  label: ReactNode;
  required?: boolean;
  hint?: ReactNode;
  children: ReactNode;
  className?: string;
};

// label이 children을 감싸는 <label>이라, 인풋/드롭다운 등 내부 컨트롤을 라벨 클릭만으로도
// 포커스할 수 있다(CheckBox/Radio와 동일한 접근 방식).
function AdminFormField({
  label,
  required,
  hint,
  children,
  className,
}: AdminFormFieldProps) {
  return (
    <label
      data-slot="admin-form-field"
      className={cn('flex flex-col gap-1.5', className)}
    >
      <span className="text-[12px] font-medium text-gray-700">
        {label}
        {required && <span className="ml-1 text-system-alert">*</span>}
      </span>
      {children}
      {hint != null && <span className="text-[11px] text-gray-400">{hint}</span>}
    </label>
  );
}

// 폼 하단 취소/저장 액션 바. DialogFooter와 달리 폭 전체가 아니라 우측 정렬이다.
function AdminFormActions({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      data-slot="admin-form-actions"
      className={cn(
        'flex items-center justify-end gap-2 border-t border-gray-200 pt-5',
        className
      )}
    >
      {children}
    </div>
  );
}

export { AdminFormActions, AdminFormField, AdminFormGrid, AdminFormSection };
export type { AdminFormFieldProps, AdminFormSectionProps };

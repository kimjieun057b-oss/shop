import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

// docs/DESIGN_SYSTEM.md 6.4절 테이블 패턴. 관리자 화면 전반(주문/상품 등)에서
// 재사용하는 테이블 뼈대이며, 실제 데이터 컬럼 구성은 사용하는 쪽에서 채운다.
// density="comfortable"은 주문/배송관리처럼 한 셀에 두 줄(이름+전화번호 등)이
// 들어가는 목록 페이지용 — 데모의 .data-table(th 42px/td 59px) 스펙.

function AdminTable({ className, ...props }: ComponentProps<'table'>) {
  return (
    <div className="overflow-x-auto">
      <table
        data-slot="admin-table"
        className={cn('w-full border-collapse whitespace-nowrap', className)}
        {...props}
      />
    </div>
  );
}

function AdminTableHead({ className, ...props }: ComponentProps<'thead'>) {
  return (
    <thead data-slot="admin-table-head" className={cn(className)} {...props} />
  );
}

const adminTableHeadCellVariants = cva(
  'border-b border-gray-200 bg-gray-50 text-left text-[11px] font-medium text-gray-400',
  {
    variants: {
      density: {
        default: 'h-9.75 px-3.75',
        comfortable: 'h-10.5 px-3.25',
      },
    },
    defaultVariants: { density: 'default' },
  }
);

type AdminTableHeadCellProps = ComponentProps<'th'> &
  VariantProps<typeof adminTableHeadCellVariants>;

function AdminTableHeadCell({ className, density, ...props }: AdminTableHeadCellProps) {
  return (
    <th
      data-slot="admin-table-head-cell"
      className={cn(adminTableHeadCellVariants({ density }), className)}
      {...props}
    />
  );
}

function AdminTableBody({ className, ...props }: ComponentProps<'tbody'>) {
  return (
    <tbody
      data-slot="admin-table-body"
      className={cn('[&>tr:last-child>td]:border-b-0', className)}
      {...props}
    />
  );
}

function AdminTableRow({ className, ...props }: ComponentProps<'tr'>) {
  return <tr data-slot="admin-table-row" className={cn(className)} {...props} />;
}

const adminTableCellVariants = cva(
  'border-b border-gray-100 text-[12px] text-gray-700',
  {
    variants: {
      density: {
        default: 'h-13.25 px-3.75',
        comfortable: 'min-h-14.75 px-3.25 py-2',
      },
    },
    defaultVariants: { density: 'default' },
  }
);

type AdminTableCellProps = ComponentProps<'td'> &
  VariantProps<typeof adminTableCellVariants>;

function AdminTableCell({ className, density, ...props }: AdminTableCellProps) {
  return (
    <td
      data-slot="admin-table-cell"
      className={cn(adminTableCellVariants({ density }), className)}
      {...props}
    />
  );
}

// docs/DESIGN_SYSTEM.md 6.4절: 금액 컬럼/주문번호 컬럼 전용 보조 클래스.
const adminTableAmountClassName = 'font-semibold text-gray-800';
const adminTableOrderNoClassName = 'tabular-nums text-gray-600';

export {
  AdminTable,
  AdminTableBody,
  AdminTableCell,
  AdminTableHead,
  AdminTableHeadCell,
  AdminTableRow,
  adminTableAmountClassName,
  adminTableOrderNoClassName,
};

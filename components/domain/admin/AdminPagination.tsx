import { cn } from '@/lib/utils';

type AdminPaginationProps = {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
};

// 목록 테이블 하단의 번호형 페이지네이션. .pagination / .page-num
// components/common/Pagination과 달리 항목 수 기반이 아니라 totalPages를 직접 받는
// 단순 controlled 버전이다(관리자 목록 페이지에서 재사용).
function AdminPagination({ page, totalPages, onPageChange, className }: AdminPaginationProps) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div
      data-slot="admin-pagination"
      className={cn(
        'flex items-center justify-center gap-1.25 border-t border-gray-200 py-3.75',
        className
      )}
    >
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        aria-label="이전 페이지"
        className="flex size-6.75 items-center justify-center rounded text-[11px] text-gray-500 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
      >
        ‹
      </button>
      {pages.map((p) => (
        <button
          key={p}
          type="button"
          onClick={() => onPageChange(p)}
          aria-current={p === page || undefined}
          className={cn(
            'flex size-6.75 items-center justify-center rounded text-[11px] text-gray-500 hover:bg-gray-100',
            p === page && 'bg-gray-800 text-white hover:bg-gray-800'
          )}
        >
          {p}
        </button>
      ))}
      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
        aria-label="다음 페이지"
        className="flex size-6.75 items-center justify-center rounded text-[11px] text-gray-500 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
      >
        ›
      </button>
    </div>
  );
}

export { AdminPagination };
export type { AdminPaginationProps };

import { cn } from '@/lib/utils';

type AdminToastProps = {
  message: string | null;
  className?: string;
};

// 상태는 hooks/useAdminToast가 관리하고, 이 컴포넌트는 표시만 담당한다.
function AdminToast({ message, className }: AdminToastProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      data-slot="admin-toast"
      className={cn(
        'pointer-events-none fixed bottom-6 left-1/2 -translate-x-1/2 rounded-md bg-gray-800 px-4 py-2.75 text-[12px] text-white opacity-0 transition-opacity duration-200',
        message != null && 'opacity-100',
        className
      )}
    >
      {message}
    </div>
  );
}

export { AdminToast };
export type { AdminToastProps };

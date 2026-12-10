import Link from 'next/link';
import type { ComponentProps, ReactNode } from 'react';

import { cn } from '@/lib/utils';

function OperationStatusList({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="operation-status-list"
      className={cn('px-4.5 py-0.5', className)}
      {...props}
    />
  );
}

type OperationStatusItemProps = {
  icon?: ReactNode;
  label: ReactNode;
  count: ReactNode;
  href?: string;
  onClick?: () => void;
  className?: string;
};

function OperationStatusItem({
  icon,
  label,
  count,
  href,
  onClick,
  className,
}: OperationStatusItemProps) {
  const rowClassName = cn(
    'flex h-16.5 w-full items-center gap-3 border-b border-gray-100 text-left last:border-b-0',
    (href || onClick) && 'cursor-pointer',
    className
  );

  const content = (
    <>
      {icon != null && (
        <span className="flex size-8 shrink-0 items-center justify-center rounded-md border border-gray-200 text-[15px] text-gray-600">
          {icon}
        </span>
      )}
      <span className="text-[12px] text-gray-700">{label}</span>
      <strong className="ml-auto text-[17px] font-bold">{count}</strong>
      <span className="ml-1.25 text-gray-400">›</span>
    </>
  );

  if (href) {
    return (
      <Link href={href} className={rowClassName} onClick={onClick}>
        {content}
      </Link>
    );
  }

  return (
    <button type="button" className={rowClassName} onClick={onClick}>
      {content}
    </button>
  );
}

export { OperationStatusItem, OperationStatusList };
export type { OperationStatusItemProps };

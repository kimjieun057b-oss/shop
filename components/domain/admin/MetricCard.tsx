import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

type MetricCardProps = {
  label: ReactNode;
  value: ReactNode;
  unit?: ReactNode;
  footnote?: ReactNode;
  className?: string;
};

function MetricCard({ label, value, unit, footnote, className }: MetricCardProps) {
  return (
    <div
      className={cn(
        'min-h-25 rounded-md border border-gray-200 bg-white p-3.25 sm:min-h-28 sm:px-4.75 sm:pt-4.25 sm:pb-4',
        className
      )}
    >
      <div className="mb-3 text-[12px] text-gray-500">{label}</div>
      <div className="text-[19px] font-bold tracking-tight text-gray-900 sm:text-[23px]">
        {value}
        {unit != null && (
          <span className="ml-0.75 text-sm font-medium">{unit}</span>
        )}
      </div>
      {footnote != null && (
        <div className="mt-2 text-[11px] text-gray-400">{footnote}</div>
      )}
    </div>
  );
}

export { MetricCard };
export type { MetricCardProps };

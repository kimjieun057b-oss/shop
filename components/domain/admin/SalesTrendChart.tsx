'use client';

import { useId, useMemo } from 'react';

import { cn } from '@/lib/utils';

type SalesTrendPoint = {
  label: string;
  value: number;
};

type SalesPeriodDatum = {
  period: number;
  label: string;
  total: string;
  average: string;
  change: string;
  compare: string;
  points: SalesTrendPoint[];
};

type SalesTrendChartProps = {
  title?: string;
  data: SalesPeriodDatum[];
  activePeriod: number;
  onPeriodChange: (period: number) => void;
  maxValue?: number;
  yAxisLabels?: string[];
  legendLabel?: string;
  legendNote?: string;
  className?: string;
};

const LEFT = 55;
const RIGHT = 883;
const TOP = 22;
const BOTTOM = 151;
const VIEW_WIDTH = 900;
const VIEW_HEIGHT = 205;
const LABEL_Y = 181;

function SalesTrendChart({
  title = '매출 추이',
  data,
  activePeriod,
  onPeriodChange,
  maxValue = 1500,
  yAxisLabels = ['₩1.5M', '₩1.0M', '₩0.5M', '₩0'],
  legendLabel = '결제 완료 매출',
  legendNote = '· 취소/환불 금액 제외',
  className,
}: SalesTrendChartProps) {
  const gradientId = useId();
  const current = data.find((d) => d.period === activePeriod) ?? data[0];

  const points = useMemo(() => {
    if (!current || current.points.length === 0) return [];
    const step = current.points.length - 1;
    return current.points.map((point, index) => ({
      ...point,
      x: step === 0 ? LEFT : LEFT + ((RIGHT - LEFT) * index) / step,
      y: BOTTOM - (point.value / maxValue) * (BOTTOM - TOP),
    }));
  }, [current, maxValue]);

  const gridLines = useMemo(() => {
    const count = yAxisLabels.length;
    if (count <= 1) return [TOP];
    const step = (BOTTOM - TOP) / (count - 1);
    return yAxisLabels.map((_, index) => TOP + step * index);
  }, [yAxisLabels]);

  const linePath = points
    .map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const fillPath = linePath
    ? `${linePath} L ${RIGHT} ${BOTTOM} L ${LEFT} ${BOTTOM} Z`
    : '';

  if (!current) return null;

  return (
    <section
      data-slot="sales-trend-chart"
      className={cn('rounded-md border border-gray-200 bg-white', className)}
    >
      <div className="flex h-13.75 items-center justify-between border-b border-gray-200 px-4.5">
        <h2 className="text-sm font-bold tracking-tight">{title}</h2>
        <div className="flex items-center gap-1.75" aria-label="매출 조회 기간">
          {data.map((d) => (
            <button
              key={d.period}
              type="button"
              onClick={() => onPeriodChange(d.period)}
              className={cn(
                'rounded px-2.25 py-1.5 text-[11px] text-gray-400',
                d.period === activePeriod && 'bg-primary/10 font-semibold text-gray-700'
              )}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-7.5 px-5 pt-4.25 pb-1">
        <div>
          <div className="mb-1.5 text-[11px] text-gray-500">선택 기간 매출</div>
          <div className="text-[19px] font-bold tracking-tight sm:text-[23px]">
            {current.total}{' '}
            <span className="ml-2 text-[11px] font-semibold text-primary">
              {current.change}
            </span>
          </div>
        </div>
        <div>
          <div className="mb-1.5 text-[11px] text-gray-500">일평균 매출</div>
          <div className="text-[19px] font-bold tracking-tight sm:text-[23px]">
            {current.average}
          </div>
        </div>
        <div className="text-[11px] text-gray-400 sm:ml-auto sm:w-auto w-full">
          {current.compare}
        </div>
      </div>

      <div className="px-4.5 pt-1 pb-3.25">
        <svg
          viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
          className="block h-43.75 w-full overflow-visible sm:h-51.25"
          role="img"
          aria-label={`${current.label} 매출 추이 선 그래프`}
        >
          <defs>
            <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#8db4ff" stopOpacity={0.28} />
              <stop offset="100%" stopColor="#8db4ff" stopOpacity={0} />
            </linearGradient>
          </defs>

          {gridLines.map((y) => (
            <line
              key={y}
              x1={LEFT}
              y1={y}
              x2={RIGHT}
              y2={y}
              stroke="#edf0f3"
              strokeWidth={1}
            />
          ))}

          {yAxisLabels.map((label, index) => (
            <text
              key={label}
              x={LEFT - 10}
              y={gridLines[index] + 3}
              textAnchor="end"
              className="fill-gray-400 text-[10px]"
            >
              {label}
            </text>
          ))}

          {fillPath && <path d={fillPath} fill={`url(#${gradientId})`} opacity={0.75} />}
          {linePath && (
            <path
              d={linePath}
              fill="none"
              stroke="#4b83ed"
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {points.map((p) => (
            <circle
              key={p.label}
              cx={p.x}
              cy={p.y}
              r={4}
              fill="#fff"
              stroke="#4b83ed"
              strokeWidth={2}
            />
          ))}

          {points.map((p) => (
            <text
              key={p.label}
              x={p.x}
              y={LABEL_Y}
              textAnchor="middle"
              className="fill-gray-400 text-[10px]"
            >
              {p.label}
            </text>
          ))}
        </svg>

        <div className="mt-2 flex items-center gap-3.75 text-[10px] text-gray-400">
          <span className="flex items-center">
            <i className="mr-1.25 inline-block size-1.75 rounded-full bg-primary" />
            {legendLabel}
          </span>
          <span>{legendNote}</span>
        </div>
      </div>
    </section>
  );
}

export { SalesTrendChart };
export type { SalesPeriodDatum, SalesTrendChartProps, SalesTrendPoint };

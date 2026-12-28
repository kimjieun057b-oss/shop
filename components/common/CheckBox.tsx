'use client';

import { Checkbox as CheckboxPrimitive } from '@base-ui/react/checkbox';
import { cva, type VariantProps } from 'class-variance-authority';
import type { CSSProperties, ReactNode } from 'react';

import { cn } from '@/lib/utils';

// 바깥 박스
const checkboxControlVariants = cva(
  'group/checkbox relative flex shrink-0 items-center justify-center rounded-[4px] border-[1.5px] border-gray-300 outline-none focus-visible:ring-2 focus-visible:ring-primary data-checked:border-primary data-disabled:cursor-not-allowed data-disabled:border-gray-400 data-disabled:bg-gray-200',
  {
    variants: {
      size: {
        large: 'size-6',
        medium: 'size-4.5',
      },
      // 쇼핑몰(고객) 화면 전용 — docs/DESIGN_SYSTEM_SHOP.md. 어드민(primary/blue)과
      // 톤을 공유하지 않는 모노크롬 체크박스. 기존 admin 사용처는 기본값 그대로 유지.
      tone: {
        default: '',
        shop: 'rounded-none border-neutral-300 focus-visible:ring-black data-checked:border-black',
      },
    },
    defaultVariants: {
      size: 'large',
      tone: 'default',
    },
  }
);

// 체크 아이콘
const checkboxIndicatorVariants = cva(
  'mask-(--checkbox-icon) mask-center mask-contain mask-no-repeat block bg-primary group-data-disabled/checkbox:bg-gray-400',
  {
    variants: {
      size: {
        large: 'size-4',
        medium: 'size-3',
      },
      tone: {
        default: '',
        shop: 'bg-black',
      },
    },
    defaultVariants: {
      size: 'large',
      tone: 'default',
    },
  }
);

const checkboxLabelClassName = 'text-sm text-gray-700';
const checkboxDescriptionClassName = 'text-sm text-gray-400';

type CheckboxSize = VariantProps<typeof checkboxControlVariants>['size'];
type CheckboxTone = VariantProps<typeof checkboxControlVariants>['tone'];

type CheckBoxProps = Omit<
  CheckboxPrimitive.Root.Props,
  'className' | 'children'
> & {
  size?: CheckboxSize;
  tone?: CheckboxTone;
  className?: string;
  label?: ReactNode;
  description?: ReactNode;
};

function CheckBox({
  size = 'large',
  tone = 'default',
  className,
  label,
  description,
  ...props
}: CheckBoxProps) {
  const control = (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        checkboxControlVariants({ size, tone }),
        !label && !description && className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className={checkboxIndicatorVariants({ size, tone })}
        style={
          {
            '--checkbox-icon': `url(/icons/checkbox-check.svg)`,
          } as CSSProperties
        }
      />
    </CheckboxPrimitive.Root>
  );

  if (!label && !description) {
    return control;
  }

  return (
    <label
      className={cn(
        'flex cursor-pointer items-center gap-3 has-data-disabled:cursor-not-allowed',
        className
      )}
    >
      {control}
      <span
        className={cn(
          'flex min-w-0 flex-col items-start',
          checkboxLabelClassName
        )}
      >
        {label != null && <span>{label}</span>}
        {description != null && (
          <span className={checkboxDescriptionClassName}>{description}</span>
        )}
      </span>
    </label>
  );
}

export { CheckBox };
export type { CheckBoxProps };
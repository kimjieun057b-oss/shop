'use client';

import React from 'react';
import { Input as InputPrimitive } from '@base-ui/react/input';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/utils';

const inputVariants = cva(
  'flex w-full min-w-0 rounded border bg-white text-sm text-gray-700 transition-colors outline-none placeholder:text-gray-400 focus-visible:border-primary/60 focus-visible:ring-2 focus-visible:ring-primary/20 disabled:pointer-events-none disabled:cursor-not-allowed disabled:border-gray-200 disabled:bg-gray-100 disabled:text-gray-400',
  {
    variants: {
      state: {
        default: 'border-gray-300',
        error: 'border-system-alert',
        completed: 'border-system-success',
      },
      size: {
        small: 'h-8.75 px-2.75 py-1',
        medium: 'h-10 px-3 py-1.5',
        large: 'h-11.5 px-3.5 py-2',
      },
    },
    defaultVariants: {
      state: 'default',
      size: 'medium',
    },
  }
);

export interface InputProps
  extends
    Omit<React.ComponentPropsWithoutRef<'input'>, 'size'>,
    VariantProps<typeof inputVariants> {
  icon?: React.ReactNode;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, state, size, icon, ...props }, ref) => {
    return (
      <div className="relative flex w-full items-center">
        <InputPrimitive
          ref={ref}
          data-slot="input"
          className={cn(
            inputVariants({ state, size }),
            icon && 'pr-9',
            className
          )}
          {...props}
        />
        {icon && (
          <span className="absolute right-3 flex items-center text-icon-sub">
            {icon}
          </span>
        )}
      </div>
    );
  }
);
Input.displayName = 'Input';

export { Input, inputVariants };
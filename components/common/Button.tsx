'use client';

import { Button as ButtonPrimitive } from '@base-ui/react/button';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex cursor-pointer items-center justify-center rounded-md font-medium whitespace-nowrap transition-colors outline-none select-none focus-visible:ring-2 focus-visible:ring-primary/30 disabled:pointer-events-none disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_img]:pointer-events-none [&_img]:shrink-0',
  {
    variants: {
      variant: {
        primary:
          'border border-gray-800 bg-gray-800 text-white hover:bg-gray-900 disabled:border-gray-200 disabled:bg-gray-200 disabled:text-gray-500',
        secondary:
          'border border-primary bg-white text-primary hover:bg-primary/5 disabled:border-gray-300 disabled:bg-gray-100 disabled:text-gray-500',
        outline:
          'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 active:bg-gray-100 disabled:border-gray-200 disabled:bg-gray-100 disabled:text-gray-500',
        // 쇼핑몰(고객) 화면 전용 — docs/DESIGN_SYSTEM_SHOP.md 5.1절. 어드민 variant와 토큰을
        // 공유하지 않으며(neutral/black/white), 모서리도 각지게(rounded-none) 둔다.
        shopPrimary: 'rounded-none border border-black bg-black text-white uppercase tracking-wide hover:bg-neutral-800 focus-visible:ring-black/30 disabled:border-neutral-300 disabled:bg-neutral-300 disabled:text-neutral-500',
        shopOutline: 'rounded-none border border-black bg-white text-black uppercase tracking-wide hover:bg-neutral-50 focus-visible:ring-black/30 active:bg-neutral-100 disabled:border-neutral-200 disabled:text-neutral-400',
      },
      size: {
        giant: 'gap-2.5 px-6 py-3.25 text-sm [&_svg]:size-5 [&_img]:size-5',
        large: 'gap-2 px-5 py-2.75 text-sm [&_svg]:size-4.5 [&_img]:size-4.5',
        medium: 'gap-1.5 px-4 py-2 text-sm [&_svg]:size-4 [&_img]:size-4',
        small: 'gap-1.25 px-3 py-1.5 text-sm [&_svg]:size-3.5 [&_img]:size-3.5',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'large',
    },
  }
);

type ButtonProps = ButtonPrimitive.Props &
  VariantProps<typeof buttonVariants> & {
    leftIcon?: ReactNode;
    rightIcon?: ReactNode;
  };

function Button({
  className,
  variant,
  size,
  leftIcon,
  rightIcon,
  children,
  ...props
}: ButtonProps) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    >
      {leftIcon}
      {children}
      {rightIcon}
    </ButtonPrimitive>
  );
}

export { Button, buttonVariants };
export type { ButtonProps };
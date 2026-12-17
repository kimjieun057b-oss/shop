'use client';

import { Switch as SwitchPrimitive } from '@base-ui/react/switch';

import { cn } from '@/lib/utils';

export interface ToggleProps {
  checked: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  label?: string;
}

function Toggle({
  checked,
  onCheckedChange,
  disabled = false,
  label,
}: ToggleProps) {
  return (
    <label className="flex items-center gap-2">
      <SwitchPrimitive.Root
        data-slot="toggle"
        checked={checked}
        onCheckedChange={(value) => onCheckedChange?.(value)}
        disabled={disabled}
        className={cn(
          'relative inline-flex h-6.5 w-12.5 shrink-0 items-center rounded-full px-1 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary/30 disabled:cursor-not-allowed',
          disabled
            ? 'bg-gray-100'
            : checked
              ? 'bg-system-success'
              : 'bg-gray-400'
        )}
      >
        <span
          className={cn(
            'absolute top-1/2 left-1.5 -translate-y-1/2 ml-1.5 text-[0.625rem] font-bold transition-opacity duration-200',
            checked ? 'opacity-100' : 'opacity-0',
            disabled ? 'text-gray-500' : 'text-white'
          )}
        >
          ON
        </span>
        <span
          className={cn(
            'absolute top-1/2 right-1.5 mr-0.5 -translate-y-1/2 text-[0.625rem] font-bold transition-opacity duration-200',
            checked ? 'opacity-0' : 'opacity-100',
            disabled ? 'text-gray-500' : 'text-white'
          )}
        >
          OFF
        </span>
        <SwitchPrimitive.Thumb
          data-slot="toggle-thumb"
          className={cn(
            'size-5 shrink-0 rounded-full shadow transition-transform duration-200 ease-in-out',
            checked ? 'translate-x-5.5' : 'translate-x-0',
            disabled ? 'bg-gray-300' : 'bg-white'
          )}
        />
      </SwitchPrimitive.Root>
      {label && <span className="text-sm text-gray-700">{label}</span>}
    </label>
  );
}

export { Toggle };
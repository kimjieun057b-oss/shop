'use client';

import {
  useState,
  type ComponentProps,
  type DragEvent,
  type ReactNode,
} from 'react';

import { cn } from '@/lib/utils';
import Image from 'next/image';

export interface FileUploadProps extends Omit<
  ComponentProps<'input'>,
  'type' | 'title'
> {
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  state?: 'default' | 'error';
  containerClassName?: string;
}

function FileUpload({
  title,
  description,
  icon = (
    <Image
      src="/icons/upload.svg"
      alt="파일 업로드"
      width={20}
      height={20}
      aria-hidden
    />
  ),
  state = 'default',
  className,
  containerClassName,
  disabled,
  multiple,
  ...props
}: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (event: DragEvent<HTMLLabelElement>) => {
    // preventDefault를 해야 브라우저가 drop을 허용한다.
    event.preventDefault();
    if (!disabled) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (event: DragEvent<HTMLLabelElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setIsDragging(false);
    }
  };

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setIsDragging(false);

    const input = event.currentTarget.querySelector('input');
    const dropped = Array.from(event.dataTransfer.files);
    if (disabled || !input || dropped.length === 0) {
      return;
    }

    // 드롭한 파일을 input에 넣고 change를 발생시켜, 클릭 선택과 같은 onChange 흐름을 탄다.
    const transfer = new DataTransfer();
    (multiple ? dropped : dropped.slice(0, 1)).forEach((file) =>
      transfer.items.add(file)
    );
    input.files = transfer.files;
    input.dispatchEvent(new Event('change', { bubbles: true }));
  };

  return (
    <label
      data-slot="file-upload"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        'relative flex w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-md border border-dashed bg-gray-50 px-4 py-4.5 text-center text-sm transition-colors has-focus-visible:border-primary/60 has-disabled:pointer-events-none has-disabled:cursor-not-allowed has-disabled:opacity-50',
        state === 'error'
          ? 'border-system-alert'
          : isDragging
            ? 'border-gray-500'
            : 'border-gray-300 hover:border-gray-400',
        containerClassName
      )}
    >
      <input
        type="file"
        disabled={disabled}
        multiple={multiple}
        className={cn(
          'absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-not-allowed',
          className
        )}
        {...props}
      />
      {icon}
      <span className="text-gray-700">{title}</span>
      {description ? (
        <span className="text-sm text-gray-400">{description}</span>
      ) : null}
    </label>
  );
}

export interface FileUploadItemProps {
  /** 파일명 등 표시할 내용 */
  label: ReactNode;
  state?: 'default' | 'error';
  /** state가 'error'일 때만 표시되는 안내 문구 */
  errorMessage?: ReactNode;
  onRemove?: () => void;
  className?: string;
}

function FileUploadItem({
  label,
  state = 'default',
  errorMessage,
  onRemove,
  className,
}: FileUploadItemProps) {
  const isError = state === 'error';

  return (
    <div
      data-slot="file-upload-item"
      className={cn(
        'flex w-full flex-col gap-2.5 rounded-md border bg-white px-4 py-2.5 text-sm',
        isError ? 'border-system-alert' : 'border-gray-200',
        className
      )}
    >
      <div className="flex items-center justify-between gap-4">
        <span className="min-w-0 truncate text-gray-700">{label}</span>
        <button
          type="button"
          onClick={onRemove}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1 text-gray-600"
        >
          삭제
          <Image
            src="/icons/x.svg"
            alt="삭제 버튼"
            width={16}
            height={16}
            aria-hidden
            className="size-4"
          />
        </button>
      </div>
      {isError && errorMessage ? (
        <>
          <div className="h-px bg-gray-200" />
          <p className="flex items-start gap-1 text-system-alert">
            <span
              aria-hidden
              className="mt-0.5 size-4 shrink-0 bg-system-alert mask-[url(/icons/alert-circle.svg)] mask-center mask-contain mask-no-repeat"
            />
            <span className="min-w-0">{errorMessage}</span>
          </p>
        </>
      ) : null}
    </div>
  );
}

export { FileUpload, FileUploadItem };
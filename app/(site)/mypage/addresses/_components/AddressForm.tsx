'use client';

import { useState } from 'react';

import { Button } from '@/components/common/Button';
import { CheckBox } from '@/components/common/CheckBox';
import { Input } from '@/components/common/Input';

import type { AddressFormInput } from '../../_actions/addresses';
import type { Address } from '@/lib/db/addresses';

type AddressFormProps = {
  initial?: Address;
  disableDefaultOption?: boolean;
  onCancel?: () => void;
  onSubmit: (input: AddressFormInput) => Promise<{ error?: string }>;
};

function AddressForm({ initial, disableDefaultOption, onCancel, onSubmit }: AddressFormProps) {
  const [label, setLabel] = useState(initial?.label ?? '');
  const [recipientName, setRecipientName] = useState(initial?.recipientName ?? '');
  const [recipientPhone, setRecipientPhone] = useState(initial?.recipientPhone ?? '');
  const [address, setAddress] = useState(initial?.address ?? '');
  const [isDefault, setIsDefault] = useState(initial?.isDefault ?? false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    if (!label.trim() || !recipientName.trim() || !recipientPhone.trim() || !address.trim()) {
      setError('모든 항목을 입력해 주세요.');
      return;
    }

    setIsSubmitting(true);
    setError(null);
    const result = await onSubmit({ label, recipientName, recipientPhone, address, isDefault });
    setIsSubmitting(false);
    if (result.error) {
      setError(result.error);
    }
  }

  return (
    <div className="flex flex-col gap-3.5 rounded-lg border border-gray-200 p-4.5">
      <div className="flex flex-col gap-1.5">
        <label className="text-sm text-gray-500">배송지명</label>
        <Input
          size="small"
          placeholder="예) 집, 회사"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label className="text-sm text-gray-500">받는 사람</label>
        <Input size="small" value={recipientName} onChange={(e) => setRecipientName(e.target.value)} />
      </div>
      <div className="flex flex-col gap-1.5">
        <label className="text-sm text-gray-500">연락처</label>
        <Input
          size="small"
          placeholder="010-1234-5678"
          value={recipientPhone}
          onChange={(e) => setRecipientPhone(e.target.value)}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label className="text-sm text-gray-500">배송지 주소</label>
        <Input
          size="small"
          placeholder="예) 서울특별시 강남구 테헤란로 123, 4층"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
        />
      </div>

      <CheckBox
        size="medium"
        checked={isDefault}
        onCheckedChange={setIsDefault}
        disabled={disableDefaultOption}
        label="기본 배송지로 설정"
      />

      {error && <p className="text-sm text-system-alert">{error}</p>}

      <div className="flex gap-2">
        <Button size="small" onClick={handleSubmit} disabled={isSubmitting}>
          {isSubmitting ? '저장 중...' : '저장'}
        </Button>
        {onCancel && (
          <Button size="small" variant="outline" onClick={onCancel} disabled={isSubmitting}>
            취소
          </Button>
        )}
      </div>
    </div>
  );
}

export { AddressForm };

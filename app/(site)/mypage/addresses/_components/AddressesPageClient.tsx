'use client';

import { useState } from 'react';

import { Button } from '@/components/common/Button';

import {
  createAddressAction,
  deleteAddressAction,
  setDefaultAddressAction,
  updateAddressAction,
} from '../../_actions/addresses';
import type { Address } from '@/lib/db/addresses';
import { AddressForm } from './AddressForm';

function AddressesPageClient({ addresses: initialAddresses }: { addresses: Address[] }) {
  const [addresses, setAddresses] = useState(initialAddresses);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [pendingId, setPendingId] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isOnlyAddress = addresses.length <= 1;

  async function handleCreate(input: Parameters<typeof createAddressAction>[0]) {
    const result = await createAddressAction(input);
    if (result.error) return { error: result.error };

    setAddresses((prev) => {
      const shouldBeDefault = input.isDefault || prev.length === 0;
      const rest = shouldBeDefault ? prev.map((a) => ({ ...a, isDefault: false })) : prev;
      const created: Address = {
        id: result.id!,
        ...input,
        isDefault: shouldBeDefault,
        createdAt: new Date().toISOString(),
      };
      return [created, ...rest];
    });
    setIsAdding(false);
    return {};
  }

  async function handleUpdate(id: number, input: Parameters<typeof updateAddressAction>[1]) {
    const result = await updateAddressAction(id, input);
    if (result.error) return { error: result.error };

    setAddresses((prev) =>
      prev.map((a) => {
        if (a.id === id) return { ...a, ...input };
        if (input.isDefault) return { ...a, isDefault: false };
        return a;
      })
    );
    setEditingId(null);
    return {};
  }

  async function handleDelete(address: Address) {
    const prevAddresses = addresses;
    // 삭제한 배송지가 기본배송지였다면, 서버(deleteAddress)가 남은 배송지 중 가장 최근 것을
    // 자동으로 기본배송지로 승격시키므로 클라이언트 상태도 그에 맞춰 둔다.
    setAddresses((prev) => {
      const rest = prev.filter((a) => a.id !== address.id);
      if (!address.isDefault || rest.length === 0) return rest;
      return rest.map((a, index) => ({ ...a, isDefault: index === 0 }));
    });
    setPendingId(address.id);

    const result = await deleteAddressAction(address.id);
    setPendingId(null);
    if (result.error) {
      setAddresses(prevAddresses);
      setErrorMessage(result.error);
    }
  }

  async function handleSetDefault(address: Address) {
    const prevAddresses = addresses;
    setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === address.id })));
    setPendingId(address.id);

    const result = await setDefaultAddressAction(address.id);
    setPendingId(null);
    if (result.error) {
      setAddresses(prevAddresses);
      setErrorMessage(result.error);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {errorMessage && <p className="text-sm text-red-600">{errorMessage}</p>}

      {addresses.length === 0 && !isAdding && (
        <p className="py-8 text-center text-sm text-neutral-500">등록된 배송지가 없습니다.</p>
      )}

      <div className="flex flex-col gap-3">
        {addresses.map((address) =>
          editingId === address.id ? (
            <AddressForm
              key={address.id}
              initial={address}
              disableDefaultOption={isOnlyAddress}
              onCancel={() => setEditingId(null)}
              onSubmit={(input) => handleUpdate(address.id, input)}
            />
          ) : (
            <div key={address.id} className="flex flex-col gap-2 border border-neutral-200 p-4.5">
              <div className="flex items-center gap-2">
                <span className="font-medium text-neutral-900">{address.label}</span>
                {address.isDefault && (
                  <span className="text-xs font-semibold tracking-wide text-neutral-900 uppercase">
                    기본배송지
                  </span>
                )}
              </div>
              <p className="text-sm text-neutral-700">
                {address.recipientName} · {address.recipientPhone}
              </p>
              <p className="text-sm text-neutral-500">{address.address}</p>

              <div className="mt-2 flex gap-3">
                {!address.isDefault && (
                  <button
                    type="button"
                    onClick={() => handleSetDefault(address)}
                    disabled={pendingId === address.id}
                    className="text-sm font-medium text-neutral-900 underline underline-offset-2 hover:text-black disabled:opacity-40"
                  >
                    기본 배송지로 설정
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setEditingId(address.id)}
                  className="text-sm text-neutral-500 hover:text-black"
                >
                  수정
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(address)}
                  disabled={pendingId === address.id}
                  className="text-sm text-neutral-400 hover:text-black disabled:opacity-40"
                >
                  삭제
                </button>
              </div>
            </div>
          )
        )}
      </div>

      {isAdding ? (
        <AddressForm
          disableDefaultOption={addresses.length === 0}
          onCancel={() => setIsAdding(false)}
          onSubmit={handleCreate}
        />
      ) : (
        <Button
          variant="shopOutline"
          size="small"
          onClick={() => setIsAdding(true)}
          className="self-start"
        >
          + 새 배송지 추가
        </Button>
      )}
    </div>
  );
}

export { AddressesPageClient };

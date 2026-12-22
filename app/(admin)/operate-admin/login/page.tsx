'use client';

import { useActionState, useState } from 'react';

import { Button } from '@/components/common/Button';
import { CheckBox } from '@/components/common/CheckBox';
import { Input } from '@/components/common/Input';
import { AdminFormField } from '@/components/domain/admin';

import { adminLoginAction } from './_actions';
import type { AdminAuthActionState } from './_actions';

const INITIAL_STATE: AdminAuthActionState = {};

export default function AdminLoginPage() {
  const [state, formAction, isSubmitting] = useActionState(adminLoginAction, INITIAL_STATE);
  const [keepSignedIn, setKeepSignedIn] = useState(true);

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-95">
        <div className="mb-7 flex flex-col items-center gap-3 text-center">
          <span className="flex size-10 items-center justify-center rounded-lg bg-gray-900 text-[16px] font-bold text-white">
            S
          </span>
          <div>
            <h1 className="text-[16px] font-bold tracking-tight text-gray-900">
              STORE ADMIN
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              쇼핑몰 운영진 전용 관리자 페이지입니다.
            </p>
          </div>
        </div>

        <div className="rounded-md border border-gray-200 bg-white p-6">
          <form className="flex flex-col gap-4" action={formAction}>
            <AdminFormField label="이메일" required>
              <Input
                name="email"
                size="small"
                type="email"
                autoComplete="username"
                placeholder="예) owner@brandstore.com"
                required
              />
            </AdminFormField>

            <AdminFormField label="비밀번호" required>
              <Input
                name="password"
                size="small"
                type="password"
                autoComplete="current-password"
                placeholder="비밀번호를 입력하세요"
                required
              />
            </AdminFormField>

            <CheckBox
              label="로그인 상태 유지"
              checked={keepSignedIn}
              onCheckedChange={setKeepSignedIn}
            />

            {state.error && <p className="text-sm text-system-alert">{state.error}</p>}

            <Button type="submit" size="large" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? '로그인 중...' : '로그인'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}

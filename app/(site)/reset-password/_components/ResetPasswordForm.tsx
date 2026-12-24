'use client';

import { useActionState } from 'react';

import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';

import { resetPasswordAction } from '../../_actions/auth';
import type { ResetPasswordState } from '../../_actions/auth';

const INITIAL_STATE: ResetPasswordState = {};

function ResetPasswordForm({ token }: { token: string }) {
  const [state, formAction, isPending] = useActionState(resetPasswordAction, INITIAL_STATE);

  return (
    <div className="mx-auto flex w-full max-w-100 flex-col gap-6 px-4 py-12 sm:py-16">
      <h1 className="text-xl font-semibold text-gray-900">비밀번호 재설정</h1>

      <form action={formAction} className="flex flex-col gap-4">
        <input type="hidden" name="token" value={token} />

        <div className="flex flex-col gap-1.5">
          <label htmlFor="newPassword" className="text-sm font-medium text-gray-700">
            새 비밀번호
          </label>
          <Input id="newPassword" name="newPassword" type="password" size="small" minLength={8} required />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="newPasswordConfirm" className="text-sm font-medium text-gray-700">
            새 비밀번호 확인
          </label>
          <Input id="newPasswordConfirm" name="newPasswordConfirm" type="password" size="small" required />
        </div>

        {state.error && <p className="text-sm text-system-alert">{state.error}</p>}

        <Button type="submit" disabled={isPending} className="w-full justify-center">
          {isPending ? '변경 중...' : '비밀번호 변경'}
        </Button>
      </form>
    </div>
  );
}

export { ResetPasswordForm };

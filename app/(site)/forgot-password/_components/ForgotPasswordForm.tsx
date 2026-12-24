'use client';

import Link from 'next/link';
import { useActionState } from 'react';

import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';

import { requestPasswordResetAction } from '../../_actions/auth';
import type { RequestPasswordResetState } from '../../_actions/auth';

const INITIAL_STATE: RequestPasswordResetState = {};

function ForgotPasswordForm() {
  const [state, formAction, isPending] = useActionState(requestPasswordResetAction, INITIAL_STATE);

  return (
    <div className="mx-auto flex w-full max-w-100 flex-col gap-6 px-4 py-12 sm:py-16">
      <div className="flex flex-col gap-2">
        <h1 className="text-xl font-semibold text-gray-900">비밀번호 찾기</h1>
        <p className="text-sm text-gray-500">
          가입한 이메일을 입력하면 비밀번호 재설정 링크를 보내드립니다.
        </p>
      </div>

      {state.success ? (
        <p className="rounded-lg border border-gray-200 bg-gray-50 p-4 text-sm text-gray-700">
          입력하신 이메일로 재설정 링크를 보냈습니다. 메일함을 확인해 주세요. (링크는 30분간 유효합니다)
        </p>
      ) : (
        <form action={formAction} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="email" className="text-sm font-medium text-gray-700">
              이메일
            </label>
            <Input id="email" name="email" type="email" size="small" required />
          </div>

          {state.error && <p className="text-sm text-system-alert">{state.error}</p>}

          <Button type="submit" disabled={isPending} className="w-full justify-center">
            {isPending ? '전송 중...' : '재설정 링크 보내기'}
          </Button>
        </form>
      )}

      <p className="text-center text-sm text-gray-500">
        <Link href="/login" className="font-medium text-primary">
          로그인으로 돌아가기
        </Link>
      </p>
    </div>
  );
}

export { ForgotPasswordForm };

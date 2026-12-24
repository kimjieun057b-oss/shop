'use client';

import Link from 'next/link';
import { useActionState } from 'react';

import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';

import { loginAction } from '../../_actions/auth';
import type { AuthActionState } from '../../_actions/auth';

const INITIAL_STATE: AuthActionState = {};

function LoginForm() {
  const [state, formAction, isPending] = useActionState(loginAction, INITIAL_STATE);

  return (
    <div className="mx-auto flex w-full max-w-100 flex-col gap-6 px-4 py-12 sm:py-16">
      <h1 className="text-xl font-semibold text-gray-900">로그인</h1>

      <form action={formAction} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="email" className="text-sm font-medium text-gray-700">
            이메일
          </label>
          <Input id="email" name="email" type="email" size="small" required />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="password" className="text-sm font-medium text-gray-700">
            비밀번호
          </label>
          <Input id="password" name="password" type="password" size="small" required />
        </div>

        {state.error && <p className="text-sm text-system-alert">{state.error}</p>}

        <Button type="submit" disabled={isPending} className="w-full justify-center">
          {isPending ? '로그인 중...' : '로그인'}
        </Button>
      </form>

      <p className="text-center text-sm text-gray-500">
        <Link href="/forgot-password" className="font-medium text-primary">
          비밀번호를 잊으셨나요?
        </Link>
      </p>

      <p className="text-center text-sm text-gray-500">
        아직 계정이 없으신가요?{' '}
        <Link href="/signup" className="font-medium text-primary">
          회원가입
        </Link>
      </p>
    </div>
  );
}

export { LoginForm };

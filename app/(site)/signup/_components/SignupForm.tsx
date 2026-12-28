'use client';

import Link from 'next/link';
import { useActionState } from 'react';

import { Button } from '@/components/common/Button';
import { CheckBox } from '@/components/common/CheckBox';
import { Input } from '@/components/common/Input';

import { signupAction } from '../../_actions/auth';
import type { AuthActionState } from '../../_actions/auth';

const INITIAL_STATE: AuthActionState = {};

function SignupForm() {
  const [state, formAction, isPending] = useActionState(signupAction, INITIAL_STATE);

  return (
    <div className="mx-auto flex w-full max-w-100 flex-col gap-6 px-4 py-12 sm:py-16">
      <h1 className="text-xl font-semibold text-gray-900">회원가입</h1>

      <form action={formAction} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="name" className="text-sm font-medium text-gray-700">
            이름
          </label>
          <Input id="name" name="name" size="small" required />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="email" className="text-sm font-medium text-gray-700">
            이메일
          </label>
          <Input id="email" name="email" type="email" size="small" required />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="phone" className="text-sm font-medium text-gray-700">
            휴대폰번호
          </label>
          <Input id="phone" name="phone" placeholder="010-1234-5678" size="small" required />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="password" className="text-sm font-medium text-gray-700">
            비밀번호
          </label>
          <Input
            id="password"
            name="password"
            type="password"
            size="small"
            minLength={8}
            required
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="passwordConfirm" className="text-sm font-medium text-gray-700">
            비밀번호 확인
          </label>
          <Input id="passwordConfirm" name="passwordConfirm" type="password" size="small" required />
        </div>

        <CheckBox
          name="agreeTerms"
          size="medium"
          required
          label={
            <span>
              (필수){' '}
              <Link
                href="/terms"
                target="_blank"
                className="underline"
                onClick={(event) => event.stopPropagation()}
              >
                이용약관
              </Link>{' '}
              및{' '}
              <Link
                href="/privacy"
                target="_blank"
                className="underline"
                onClick={(event) => event.stopPropagation()}
              >
                개인정보처리방침
              </Link>
              에 동의합니다.
            </span>
          }
        />

        {state.error && <p className="text-sm text-system-alert">{state.error}</p>}

        <Button type="submit" disabled={isPending} className="w-full justify-center">
          {isPending ? '가입 처리 중...' : '회원가입'}
        </Button>
      </form>

      <p className="text-center text-sm text-gray-500">
        이미 계정이 있으신가요?{' '}
        <Link href="/login" className="font-medium text-primary">
          로그인
        </Link>
      </p>
    </div>
  );
}

export { SignupForm };

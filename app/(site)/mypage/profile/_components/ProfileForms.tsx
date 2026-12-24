'use client';

import { useActionState, useEffect, useRef, useState } from 'react';

import { Button } from '@/components/common/Button';
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
} from '@/components/common/Dialog';
import { Input } from '@/components/common/Input';

import { updatePasswordAction, updateProfileAction, withdrawAction } from '../../_actions/profile';
import type { ProfileActionState, WithdrawActionState } from '../../_actions/profile';

const INITIAL_STATE: ProfileActionState = {};
const WITHDRAW_INITIAL_STATE: WithdrawActionState = {};

function ProfileForms({ email, name, phone }: { email: string; name: string; phone: string }) {
  const [profileState, profileFormAction, isProfilePending] = useActionState(
    updateProfileAction,
    INITIAL_STATE
  );
  const [passwordState, passwordFormAction, isPasswordPending] = useActionState(
    updatePasswordAction,
    INITIAL_STATE
  );
  const passwordFormRef = useRef<HTMLFormElement>(null);
  const [isWithdrawOpen, setWithdrawOpen] = useState(false);
  const [withdrawState, withdrawFormAction, isWithdrawPending] = useActionState(
    withdrawAction,
    WITHDRAW_INITIAL_STATE
  );

  useEffect(() => {
    if (passwordState.success) {
      passwordFormRef.current?.reset();
    }
  }, [passwordState]);

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-4 rounded-lg border border-gray-200 p-4.5 sm:p-5">
        <h2 className="text-sm font-semibold text-gray-800">기본 정보</h2>

        <form action={profileFormAction} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="email" className="text-sm text-gray-500">
              이메일
            </label>
            <Input id="email" value={email} size="small" disabled />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="name" className="text-sm text-gray-500">
              이름
            </label>
            <Input id="name" name="name" defaultValue={name} size="small" required />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="phone" className="text-sm text-gray-500">
              휴대폰번호
            </label>
            <Input
              id="phone"
              name="phone"
              defaultValue={phone}
              placeholder="010-1234-5678"
              size="small"
              required
            />
          </div>

          {profileState.error && <p className="text-sm text-system-alert">{profileState.error}</p>}
          {profileState.success && (
            <p className="text-sm text-system-success">프로필이 수정되었습니다.</p>
          )}

          <Button type="submit" disabled={isProfilePending} size="small" className="self-start">
            {isProfilePending ? '저장 중...' : '프로필 저장'}
          </Button>
        </form>
      </section>

      <section className="flex flex-col gap-4 rounded-lg border border-gray-200 p-4.5 sm:p-5">
        <h2 className="text-sm font-semibold text-gray-800">비밀번호 변경</h2>

        <form ref={passwordFormRef} action={passwordFormAction} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="currentPassword" className="text-sm text-gray-500">
              현재 비밀번호
            </label>
            <Input id="currentPassword" name="currentPassword" type="password" size="small" required />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="newPassword" className="text-sm text-gray-500">
              새 비밀번호
            </label>
            <Input
              id="newPassword"
              name="newPassword"
              type="password"
              size="small"
              minLength={8}
              required
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="newPasswordConfirm" className="text-sm text-gray-500">
              새 비밀번호 확인
            </label>
            <Input id="newPasswordConfirm" name="newPasswordConfirm" type="password" size="small" required />
          </div>

          {passwordState.error && <p className="text-sm text-system-alert">{passwordState.error}</p>}
          {passwordState.success && (
            <p className="text-sm text-system-success">비밀번호가 변경되었습니다.</p>
          )}

          <Button type="submit" disabled={isPasswordPending} size="small" className="self-start">
            {isPasswordPending ? '변경 중...' : '비밀번호 변경'}
          </Button>
        </form>
      </section>

      <section className="flex flex-col gap-3 rounded-lg border border-gray-200 p-4.5 sm:p-5">
        <h2 className="text-sm font-semibold text-gray-800">회원 탈퇴</h2>
        <p className="text-sm text-gray-500">
          탈퇴하면 로그인할 수 없게 되며, 되돌릴 수 없습니다.
        </p>
        <Button
          type="button"
          variant="outline"
          size="small"
          className="self-start"
          onClick={() => setWithdrawOpen(true)}
        >
          회원 탈퇴
        </Button>
      </section>

      <Dialog open={isWithdrawOpen} onOpenChange={setWithdrawOpen}>
        <DialogContent className="w-full max-w-95">
          <DialogHeader
            title="정말 탈퇴하시겠어요?"
            description="비밀번호를 입력하면 탈퇴가 즉시 처리되며, 되돌릴 수 없습니다."
          />
          <DialogBody>
            <form id="withdraw-form" action={withdrawFormAction} className="flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="withdrawPassword" className="text-sm text-gray-500">
                  비밀번호
                </label>
                <Input
                  id="withdrawPassword"
                  name="password"
                  type="password"
                  size="small"
                  autoComplete="current-password"
                  required
                />
              </div>
              {withdrawState.error && (
                <p className="text-sm text-system-alert">{withdrawState.error}</p>
              )}
            </form>
          </DialogBody>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setWithdrawOpen(false)}>
              취소
            </Button>
            <Button type="submit" form="withdraw-form" disabled={isWithdrawPending}>
              {isWithdrawPending ? '처리 중...' : '탈퇴하기'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export { ProfileForms };

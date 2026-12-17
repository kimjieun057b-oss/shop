'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Button } from '@/components/common/Button';
import { CheckBox } from '@/components/common/CheckBox';
import { Input } from '@/components/common/Input';
import { AdminFormField } from '@/components/domain/admin';

import { useAdminToastContext } from '../_components/admin-toast-context';
import { DASHBOARD_PATH } from '../_components/nav-config';

export default function AdminLoginPage() {
  const router = useRouter();
  const { showToast } = useAdminToastContext();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [keepSignedIn, setKeepSignedIn] = useState(true);
  const [isSubmitting, setSubmitting] = useState(false);

  function handleSubmit() {
    if (!email.trim() || !password.trim()) {
      showToast('이메일과 비밀번호를 입력해 주세요.');
      return;
    }

    setSubmitting(true);
    showToast('로그인되었습니다.');
    router.push(DASHBOARD_PATH);
  }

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
          <form
            className="flex flex-col gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              handleSubmit();
            }}
          >
            <AdminFormField label="이메일" required>
              <Input
                size="small"
                type="email"
                autoComplete="username"
                placeholder="예) owner@brandstore.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </AdminFormField>

            <AdminFormField label="비밀번호" required>
              <Input
                size="small"
                type="password"
                autoComplete="current-password"
                placeholder="비밀번호를 입력하세요"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </AdminFormField>

            <CheckBox
              label="로그인 상태 유지"
              checked={keepSignedIn}
              onCheckedChange={setKeepSignedIn}
            />

            <Button type="submit" size="large" className="w-full" disabled={isSubmitting}>
              로그인
            </Button>
          </form>
        </div>

        <p className="mt-5 text-center text-sm text-gray-400">
          ※ 데모 화면이며, 이메일·비밀번호를 입력하면 실제 인증 없이 대시보드로 이동합니다.
        </p>
      </div>
    </div>
  );
}

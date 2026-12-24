import type { Metadata } from 'next';

import { ForgotPasswordForm } from './_components/ForgotPasswordForm';

export const metadata: Metadata = {
  title: '비밀번호 찾기',
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}

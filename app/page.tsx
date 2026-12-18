import Link from 'next/link';

import { logoutAction } from './(site)/_actions/auth';
import { Button } from '@/components/common/Button';
import { getSessionUser } from '@/lib/auth/session';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const user = await getSessionUser();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      {user ? (
        <>
          <p className="text-gray-700">{user.name}님, 환영합니다.</p>
          <div className="flex gap-3">
            <Button nativeButton={false} render={<Link href="/mypage" />} size="small" variant="outline">
              마이페이지
            </Button>
            <Button nativeButton={false} render={<Link href="/cart" />} size="small">
              장바구니
            </Button>
            <form action={logoutAction}>
              <Button type="submit" variant="outline" size="small">
                로그아웃
              </Button>
            </form>
          </div>
        </>
      ) : (
        <div className="flex gap-3">
          <Button nativeButton={false} render={<Link href="/login" />} size="small">
            로그인
          </Button>
          <Button nativeButton={false} render={<Link href="/signup" />} variant="outline" size="small">
            회원가입
          </Button>
        </div>
      )}
    </div>
  );
}

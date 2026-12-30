'use client';

import { useRouter } from 'next/navigation';
import { useState, type MouseEvent } from 'react';

import { cn } from '@/lib/utils';

import { toggleWishlistAction } from '../_actions/wishlist';

type WishlistButtonProps = {
  productId: number;
  initialWishlisted: boolean;
  isLoggedIn: boolean;
  className?: string;
};

function WishlistButton({ productId, initialWishlisted, isLoggedIn, className }: WishlistButtonProps) {
  const router = useRouter();
  const [wishlisted, setWishlisted] = useState(initialWishlisted);
  const [isPending, setIsPending] = useState(false);

  async function handleClick(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();

    if (!isLoggedIn) {
      router.push('/login');
      return;
    }
    if (isPending) return;

    const next = !wishlisted;
    setWishlisted(next);
    setIsPending(true);
    try {
      const result = await toggleWishlistAction(productId, next);
      if (result.error) setWishlisted(!next);
    } catch {
      setWishlisted(!next);
    } finally {
      setIsPending(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={wishlisted ? '위시리스트에서 삭제' : '위시리스트에 담기'}
      aria-pressed={wishlisted}
      className={cn(
        'flex size-8 items-center justify-center bg-white/80 text-lg leading-none text-neutral-900 backdrop-blur-sm',
        className
      )}
    >
      {wishlisted ? '♥' : '♡'}
    </button>
  );
}

export { WishlistButton };

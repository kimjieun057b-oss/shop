import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';

type ProductCardProps = {
  id: number;
  name: string;
  thumbnailUrl: string;
  price: number;
  discountPrice: number | null;
  isNew?: boolean;
  isBest?: boolean;
  wishlistButton?: ReactNode;
};

function ProductCard({
  id,
  name,
  thumbnailUrl,
  price,
  discountPrice,
  isNew,
  isBest,
  wishlistButton,
}: ProductCardProps) {
  return (
    <Link href={`/products/${id}`} className="group block">
      <div className="relative aspect-square w-full overflow-hidden bg-neutral-100">
        <Image
          src={thumbnailUrl}
          alt={name}
          fill
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
          className="object-cover transition-opacity group-hover:opacity-80"
        />
        {(isNew || isBest) && (
          <div className="absolute top-2 left-2 flex gap-2">
            {isNew && (
              <span className="text-[11px] font-semibold tracking-wide text-neutral-900 uppercase">New</span>
            )}
            {isBest && (
              <span className="text-[11px] font-semibold tracking-wide text-neutral-900 uppercase">Best</span>
            )}
          </div>
        )}
        {wishlistButton && <div className="absolute top-2 right-2">{wishlistButton}</div>}
      </div>
      <div className="mt-3 space-y-1">
        <p className="text-sm text-neutral-900">{name}</p>
        <div className="flex items-center gap-2 text-sm">
          {discountPrice != null ? (
            <>
              <span className="font-semibold text-neutral-900">₩{discountPrice.toLocaleString('ko-KR')}</span>
              <span className="text-neutral-400 line-through">₩{price.toLocaleString('ko-KR')}</span>
            </>
          ) : (
            <span className="font-semibold text-neutral-900">₩{price.toLocaleString('ko-KR')}</span>
          )}
        </div>
      </div>
    </Link>
  );
}

export { ProductCard };
export type { ProductCardProps };

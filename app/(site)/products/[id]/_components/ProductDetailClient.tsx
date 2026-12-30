'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';

import { Button } from '@/components/common/Button';
import { cn } from '@/lib/utils';

import { addToCartAction } from '../../../_actions/cart';
import { WishlistButton } from '../../../_components/WishlistButton';

type ProductOption = {
  id: string;
  color: string;
  size: number;
  stock: number;
  additionalPrice: number;
};

export type ProductDetailData = {
  id: number;
  name: string;
  brand: string;
  categoryName: string;
  description: string;
  material: string;
  price: number;
  discountPrice: number | null;
  discountRate: number;
  isNew: boolean;
  isBest: boolean;
  thumbnailUrl: string;
  images: string[];
  ratingAvg: number;
  reviewCount: number;
  options: ProductOption[];
};

function formatPrice(value: number) {
  return `${value.toLocaleString('ko-KR')}원`;
}

// 선택 안내/품절 같은 유효성 안내만 에러로 보고, 나머지(담김/이동 안내)는 중립 톤으로 둔다
// (docs/DESIGN_SYSTEM_SHOP.md 1장 — 포인트 컬러 없이 폼 에러만 예외적으로 빨간색 사용).
function isErrorFeedback(message: string) {
  return message.includes('선택해') || message.includes('품절') || message.includes('오류');
}

export function ProductDetailClient({
  product,
  initialWishlisted,
  isLoggedIn,
}: {
  product: ProductDetailData;
  initialWishlisted: boolean;
  isLoggedIn: boolean;
}) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const galleryImages = useMemo(
    () => [product.thumbnailUrl, ...product.images],
    [product.thumbnailUrl, product.images]
  );

  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState<number | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(null), 2000);
    return () => clearTimeout(timer);
  }, [feedback]);

  const colors = useMemo(
    () => Array.from(new Set(product.options.map((option) => option.color))),
    [product.options]
  );

  const sizesForColor = useMemo(
    () =>
      product.options
        .filter((option) => option.color === selectedColor)
        .sort((a, b) => a.size - b.size),
    [product.options, selectedColor]
  );

  const selectedOption = useMemo(
    () =>
      product.options.find(
        (option) => option.color === selectedColor && option.size === selectedSize
      ) ?? null,
    [product.options, selectedColor, selectedSize]
  );

  const basePrice = product.discountPrice ?? product.price;
  const unitPrice = basePrice + (selectedOption?.additionalPrice ?? 0);
  const totalPrice = unitPrice * quantity;

  function handleSelectColor(color: string) {
    setSelectedColor(color);
    setSelectedSize(null);
  }

  async function handleAddToCart() {
    if (!selectedOption) {
      setFeedback('색상과 사이즈를 선택해 주세요.');
      return;
    }
    if (selectedOption.stock < 1) {
      setFeedback('품절된 옵션입니다.');
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await addToCartAction(Number(selectedOption.id), quantity);
      setFeedback(
        result.error ?? `${product.name} ${quantity}개를 장바구니에 담았습니다.`
      );
    } catch {
      setFeedback('장바구니에 담는 중 오류가 발생했습니다. 다시 시도해 주세요.');
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleBuyNow() {
    if (!selectedOption) {
      setFeedback('색상과 사이즈를 선택해 주세요.');
      return;
    }
    if (selectedOption.stock < 1) {
      setFeedback('품절된 옵션입니다.');
      return;
    }
    router.push(`/checkout?optionId=${selectedOption.id}&quantity=${quantity}`);
  }

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:items-start lg:gap-16">
      <div className="flex flex-col">
        {galleryImages.map((image, index) => (
          <div key={`${image}-${index}`} className="relative aspect-square w-full bg-neutral-100">
            <Image
              src={image}
              alt={index === 0 ? product.name : ''}
              fill
              priority={index === 0}
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-6 lg:sticky lg:top-24">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs tracking-wide text-neutral-500 uppercase">
              {product.categoryName}
            </span>
            {product.isNew && (
              <span className="text-[11px] font-semibold tracking-wide text-neutral-900 uppercase">
                New
              </span>
            )}
            {product.isBest && (
              <span className="text-[11px] font-semibold tracking-wide text-neutral-900 uppercase">
                Best
              </span>
            )}
          </div>
          <p className="text-sm text-neutral-500">{product.brand}</p>
          <h1 className="text-xl font-semibold tracking-tight text-neutral-900 sm:text-2xl">
            {product.name}
          </h1>
          {product.reviewCount > 0 && (
            <a href="#reviews" className="flex items-center gap-1 text-sm text-neutral-600">
              <span className="text-neutral-900">★ {product.ratingAvg.toFixed(1)}</span>
              <span className="underline underline-offset-2">리뷰 {product.reviewCount}개</span>
            </a>
          )}
        </div>

        <div className="flex flex-col gap-1 border-b border-neutral-200 pb-6">
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-bold text-neutral-900 sm:text-2xl">
              {formatPrice(basePrice)}
            </span>
            {product.discountPrice != null && (
              <span className="text-sm text-neutral-400 line-through">
                {formatPrice(product.price)}
              </span>
            )}
          </div>
          <p className="text-sm leading-relaxed text-neutral-700">{product.description}</p>
          {product.material && <p className="text-sm text-neutral-500">소재 {product.material}</p>}
        </div>

        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <span className="text-xs tracking-wide text-neutral-500 uppercase">색상</span>
            <div className="flex flex-wrap gap-2">
              {colors.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => handleSelectColor(color)}
                  className={cn(
                    'border px-3.5 py-2 text-sm',
                    selectedColor === color
                      ? 'border-black bg-black text-white'
                      : 'border-neutral-300 bg-white text-neutral-700 hover:border-black'
                  )}
                >
                  {color}
                </button>
              ))}
            </div>
          </div>

          {selectedColor && (
            <div className="flex flex-col gap-2">
              <span className="text-xs tracking-wide text-neutral-500 uppercase">사이즈</span>
              <div className="flex flex-wrap gap-2">
                {sizesForColor.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    disabled={option.stock < 1}
                    onClick={() => setSelectedSize(option.size)}
                    className={cn(
                      'border px-3.5 py-2 text-sm',
                      option.stock < 1
                        ? 'cursor-not-allowed border-neutral-200 text-neutral-300 line-through'
                        : selectedSize === option.size
                          ? 'border-black bg-black text-white'
                          : 'border-neutral-300 bg-white text-neutral-700 hover:border-black'
                    )}
                  >
                    {option.size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {selectedOption && (
            <div className="flex items-center justify-between border-y border-neutral-200 py-3">
              <span className="text-sm text-neutral-700">
                {selectedColor} / {selectedSize}
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  aria-label="수량 감소"
                  onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                  className="flex size-7 items-center justify-center border border-neutral-300 text-neutral-700 hover:border-black"
                >
                  −
                </button>
                <span className="w-6 text-center text-sm text-neutral-900">{quantity}</span>
                <button
                  type="button"
                  aria-label="수량 증가"
                  onClick={() =>
                    setQuantity((prev) => Math.min(selectedOption.stock, prev + 1))
                  }
                  className="flex size-7 items-center justify-center border border-neutral-300 text-neutral-700 hover:border-black"
                >
                  +
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-3 border-t border-neutral-200 pt-5">
          <div className="flex items-center justify-between">
            <span className="text-xs tracking-wide text-neutral-500 uppercase">총 상품 금액</span>
            <span className="text-lg font-bold text-neutral-900">{formatPrice(totalPrice)}</span>
          </div>
          {feedback && (
            <p className={cn('text-sm', isErrorFeedback(feedback) ? 'text-red-600' : 'text-neutral-700')}>
              {feedback}
              {feedback.includes('로그인이 필요합니다') ? (
                <Link href="/login" className="ml-1.5 underline">
                  로그인하기
                </Link>
              ) : (
                feedback.includes('담았습니다') && (
                  <Link href="/cart" className="ml-1.5 underline">
                    장바구니 보기
                  </Link>
                )
              )}
            </p>
          )}
          <div className="flex gap-2">
            <WishlistButton
              productId={product.id}
              initialWishlisted={initialWishlisted}
              isLoggedIn={isLoggedIn}
              className="size-11 border border-neutral-300 text-xl backdrop-blur-none hover:border-black"
            />
            <Button
              variant="shopOutline"
              size="large"
              className="flex-1"
              onClick={handleAddToCart}
              disabled={isSubmitting}
            >
              장바구니 담기
            </Button>
            <Button variant="shopPrimary" size="large" className="flex-1" onClick={handleBuyNow}>
              바로 구매
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

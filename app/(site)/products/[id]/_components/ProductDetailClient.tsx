'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';

import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { cn } from '@/lib/utils';

import { addToCartAction } from '../../../_actions/cart';
import Image from 'next/image';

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
  options: ProductOption[];
};

function formatPrice(value: number) {
  return `${value.toLocaleString('ko-KR')}원`;
}

export function ProductDetailClient({ product }: { product: ProductDetailData }) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const galleryImages = useMemo(
    () => [product.thumbnailUrl, ...product.images],
    [product.thumbnailUrl, product.images]
  );

  const [selectedImage, setSelectedImage] = useState(galleryImages[0]);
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
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">
      <div className="flex flex-col gap-3">
        <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-gray-100 sm:rounded-xl">
          <Image
            src={selectedImage}
            alt={product.name}
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
          {galleryImages.map((image, index) => (
            <button
              key={image}
              type="button"
              onClick={() => setSelectedImage(image)}
              className={cn(
                'relative aspect-square overflow-hidden rounded-md border bg-gray-100',
                selectedImage === image ? 'border-primary' : 'border-gray-200'
              )}
              aria-label={`${product.name} 이미지 ${index + 1}`}
            >
              <Image
                src={image}
                alt=""
                fill
                sizes="80px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {product.isNew && <Badge variant="primary">NEW</Badge>}
            {product.isBest && <Badge variant="warning">BEST</Badge>}
            <Badge variant="default">{product.categoryName}</Badge>
          </div>
          <p className="text-sm font-medium text-gray-500">{product.brand}</p>
          <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">{product.name}</h1>
        </div>

        <div className="flex flex-col gap-1 border-b border-gray-200 pb-5">
          {product.discountPrice != null ? (
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-system-alert">
                {product.discountRate}%
              </span>
              <span className="text-xl font-bold text-gray-900 sm:text-2xl">
                {formatPrice(product.discountPrice)}
              </span>
            </div>
          ) : (
            <span className="text-xl font-bold text-gray-900 sm:text-2xl">
              {formatPrice(product.price)}
            </span>
          )}
          {product.discountPrice != null && (
            <span className="text-sm text-gray-400 line-through">
              {formatPrice(product.price)}
            </span>
          )}
        </div>

        <p className="text-sm whitespace-pre-line text-gray-600">{product.description}</p>
        {product.material && (
          <p className="text-sm text-gray-500">소재: {product.material}</p>
        )}

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium text-gray-700">색상</span>
            <div className="flex flex-wrap gap-2">
              {colors.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => handleSelectColor(color)}
                  className={cn(
                    'rounded-md border px-3.5 py-2 text-sm font-medium',
                    selectedColor === color
                      ? 'border-gray-800 bg-gray-800 text-white'
                      : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                  )}
                >
                  {color}
                </button>
              ))}
            </div>
          </div>

          {selectedColor && (
            <div className="flex flex-col gap-2">
              <span className="text-sm font-medium text-gray-700">사이즈</span>
              <div className="flex flex-wrap gap-2">
                {sizesForColor.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    disabled={option.stock < 1}
                    onClick={() => setSelectedSize(option.size)}
                    className={cn(
                      'rounded-md border px-3.5 py-2 text-sm font-medium',
                      option.stock < 1
                        ? 'cursor-not-allowed border-gray-200 bg-gray-100 text-gray-300 line-through'
                        : selectedSize === option.size
                          ? 'border-gray-800 bg-gray-800 text-white'
                          : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                    )}
                  >
                    {option.size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {selectedOption && (
            <div className="flex items-center justify-between rounded-md border border-gray-200 bg-gray-50 px-3.75 py-3">
              <span className="text-sm text-gray-700">
                {selectedColor} / {selectedSize}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="수량 감소"
                  onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                  className="h-7 w-7 rounded border border-gray-300 bg-white text-gray-600 hover:bg-gray-100"
                >
                  −
                </button>
                <span className="w-6 text-center text-sm font-medium text-gray-800">
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label="수량 증가"
                  onClick={() =>
                    setQuantity((prev) => Math.min(selectedOption.stock, prev + 1))
                  }
                  className="h-7 w-7 rounded border border-gray-300 bg-white text-gray-600 hover:bg-gray-100"
                >
                  +
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-3 border-t border-gray-200 pt-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">총 상품 금액</span>
            <span className="text-lg font-bold text-gray-900">{formatPrice(totalPrice)}</span>
          </div>
          {feedback && (
            <p className="text-sm text-primary">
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
            <Button
              variant="outline"
              size="large"
              className="flex-1"
              onClick={handleAddToCart}
              disabled={isSubmitting}
            >
              장바구니 담기
            </Button>
            <Button variant="primary" size="large" className="flex-1" onClick={handleBuyNow}>
              바로 구매
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

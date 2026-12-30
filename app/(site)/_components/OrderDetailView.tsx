import Image from 'next/image';
import Link from 'next/link';

import type { OrderDetail } from '@/lib/db/orders';

function formatPrice(value: number) {
  return `${value.toLocaleString('ko-KR')}원`;
}

function OrderDetailView({ order }: { order: OrderDetail }) {
  return (
    <>
      <section className="flex flex-col divide-y divide-neutral-100 border border-neutral-200">
        {order.items.map((item, index) => (
          <div key={index} className="flex items-center gap-4 p-4">
            {item.thumbnailUrl ? (
              <Link href={`/products/${item.productId}`} className="shrink-0">
                <Image
                  src={item.thumbnailUrl}
                  alt=""
                  width={72}
                  height={72}
                  className="size-18 bg-neutral-100 object-cover"
                />
              </Link>
            ) : (
              <div className="size-18 shrink-0 bg-neutral-100" aria-hidden />
            )}
            <div className="min-w-0 flex-1 text-sm">
              <Link href={`/products/${item.productId}`} className="text-neutral-900 hover:underline">
                {item.name}
              </Link>
              <p className="mt-1 text-neutral-400">
                {item.option} · {item.quantity}개
              </p>
            </div>
            <span className="shrink-0 text-sm font-medium text-neutral-900">
              {formatPrice(item.price * item.quantity)}
            </span>
          </div>
        ))}
      </section>

      <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-4 border-t border-neutral-200 pt-6 text-sm">
        <div>
          <dt className="mb-1 text-neutral-500">결제수단</dt>
          <dd className="text-neutral-900">{order.paymentMethod}</dd>
        </div>
        {order.discountAmount > 0 && (
          <div>
            <dt className="mb-1 text-neutral-500">쿠폰 할인</dt>
            <dd className="text-neutral-900">-{formatPrice(order.discountAmount)}</dd>
          </div>
        )}
        {order.mileageUsed > 0 && (
          <div>
            <dt className="mb-1 text-neutral-500">적립금 사용</dt>
            <dd className="text-neutral-900">-{formatPrice(order.mileageUsed)}</dd>
          </div>
        )}
        {order.mileageEarned > 0 && (
          <div>
            <dt className="mb-1 text-neutral-500">적립금 적립</dt>
            <dd className="text-neutral-900">+{formatPrice(order.mileageEarned)}</dd>
          </div>
        )}
        <div>
          <dt className="mb-1 text-neutral-500">총 결제금액</dt>
          <dd className="font-semibold text-neutral-900">{formatPrice(order.totalAmount)}</dd>
        </div>
        <div className="col-span-2">
          <dt className="mb-1 text-neutral-500">배송지</dt>
          <dd className="text-neutral-900">
            {order.recipientName} · {order.recipientPhone}
            <br />
            {order.recipientAddress}
          </dd>
        </div>
      </dl>
    </>
  );
}

export { formatPrice, OrderDetailView };

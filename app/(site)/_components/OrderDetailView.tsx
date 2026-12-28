import type { OrderDetail } from '@/lib/db/orders';

function formatPrice(value: number) {
  return `${value.toLocaleString('ko-KR')}원`;
}

function OrderDetailView({ order }: { order: OrderDetail }) {
  return (
    <>
      <section className="flex flex-col divide-y divide-neutral-100 border border-neutral-200">
        {order.items.map((item, index) => (
          <div key={index} className="flex items-center justify-between gap-3 p-4 text-sm">
            <span className="min-w-0 flex-1">
              <span className="text-neutral-900">{item.name}</span>
              <span className="ml-1.5 text-neutral-400">
                {item.option} · {item.quantity}개
              </span>
            </span>
            <span className="shrink-0 font-medium text-neutral-900">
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

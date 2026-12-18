import type { OrderDetail } from '@/lib/db/orders';

function formatPrice(value: number) {
  return `${value.toLocaleString('ko-KR')}원`;
}

function OrderDetailView({ order }: { order: OrderDetail }) {
  return (
    <>
      <section className="flex flex-col divide-y divide-gray-100 rounded-lg border border-gray-200">
        {order.items.map((item, index) => (
          <div key={index} className="flex items-center justify-between gap-3 p-4 text-sm">
            <span className="min-w-0 flex-1">
              <span className="text-gray-800">{item.name}</span>
              <span className="ml-1.5 text-gray-400">
                {item.option} · {item.quantity}개
              </span>
            </span>
            <span className="shrink-0 font-medium text-gray-800">
              {formatPrice(item.price * item.quantity)}
            </span>
          </div>
        ))}
      </section>

      <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 rounded-lg border border-gray-200 p-4.5 text-sm">
        <div>
          <dt className="mb-1 text-gray-400">결제수단</dt>
          <dd className="text-gray-800">{order.paymentMethod}</dd>
        </div>
        <div>
          <dt className="mb-1 text-gray-400">총 결제금액</dt>
          <dd className="font-semibold text-gray-900">{formatPrice(order.totalAmount)}</dd>
        </div>
        <div className="col-span-2">
          <dt className="mb-1 text-gray-400">배송지</dt>
          <dd className="text-gray-800">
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

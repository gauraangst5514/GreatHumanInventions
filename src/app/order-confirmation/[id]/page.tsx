import Link from "next/link";

type OrderItem = {
  slug: string;
  name: string;
  price: number;
  quantity: number;
};

type Order = {
  id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: string;
  total: number;
  payment_status: string;
  fulfillment: string;
  items: OrderItem[];
  created_at: string;
};

async function getOrder(id: string): Promise<Order | null> {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");

  try {
    const res = await fetch(`${siteUrl}/api/orders/${id}`, { cache: "no-store" });
    if (!res.ok) return null;
    const data = await res.json();
    return data.order as Order;
  } catch {
    return null;
  }
}

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await getOrder(id);

  if (!order) {
    return (
      <section className="container py-24 text-center">
        <p className="eyebrow">Order</p>
        <h1 className="mt-4 text-5xl font-semibold tracking-tight">Order not found.</h1>
        <p className="mt-5 text-neutral-600">
          This order ID doesn&apos;t exist or the database isn&apos;t connected yet.
        </p>
        <Link href="/shop" className="button-primary mt-8">
          Back to Shop
        </Link>
      </section>
    );
  }

  const inrFormatter = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  });

  const placedAt = new Date(order.created_at).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <section className="container py-16">
      {/* Hero confirmation */}
      <div className="border-b hairline pb-12 text-center">
        <div className="mx-auto mb-6 grid h-16 w-16 place-items-center border border-black bg-black text-white">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
        <p className="eyebrow">Order confirmed</p>
        <h1 className="mt-4 text-5xl font-semibold tracking-tight">
          Thank you, {order.customer_name.split(" ")[0]}.
        </h1>
        <p className="mt-5 text-neutral-600">
          Your order <span className="font-mono font-semibold">{order.id}</span> has been placed.
          We&apos;ll email you at <span className="font-medium">{order.customer_email}</span> with
          shipping updates.
        </p>
      </div>

      {/* Order details */}
      <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_360px]">
        {/* Items */}
        <div>
          <p className="eyebrow">Items ordered</p>
          <div className="mt-5 divide-y hairline border-y hairline">
            {(order.items as OrderItem[]).map((item) => (
              <div key={item.slug} className="flex items-center justify-between gap-6 py-5">
                <div>
                  <p className="font-medium">{item.name}</p>
                  <p className="mt-1 text-sm text-neutral-500">Quantity: {item.quantity}</p>
                </div>
                <p className="font-semibold">{inrFormatter.format(item.price * item.quantity)}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 flex justify-end gap-8 text-sm">
            <span className="text-neutral-500">Order total</span>
            <span className="font-semibold text-base">{inrFormatter.format(order.total)}</span>
          </div>
        </div>

        {/* Summary sidebar */}
        <aside className="space-y-6">
          <div className="border hairline p-6">
            <p className="eyebrow">Order details</p>
            <dl className="mt-4 grid gap-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-neutral-500">Order ID</dt>
                <dd className="font-mono font-medium">{order.id}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-neutral-500">Date</dt>
                <dd>{placedAt}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-neutral-500">Payment</dt>
                <dd className="capitalize">{order.payment_status}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-neutral-500">Fulfillment</dt>
                <dd className="capitalize">{order.fulfillment}</dd>
              </div>
            </dl>
          </div>

          <div className="border hairline p-6">
            <p className="eyebrow">Shipping to</p>
            <p className="mt-3 text-sm leading-6">
              {order.customer_name}
              <br />
              {order.shipping_address}
              {order.customer_phone && (
                <>
                  <br />
                  {order.customer_phone}
                </>
              )}
            </p>
          </div>

          <div className="border hairline bg-neutral-50 p-5 text-sm text-neutral-600">
            <p className="font-medium text-black">What happens next?</p>
            <p className="mt-2 leading-6">
              We&apos;ll confirm your order and share a tracking number once your items are
              dispatched. Expected delivery: 5–9 business days.
            </p>
          </div>
        </aside>
      </div>

      <div className="mt-16 flex flex-col items-center gap-4 border-t hairline pt-12 sm:flex-row sm:justify-center">
        <Link href="/shop" className="button-primary">
          Continue Shopping
        </Link>
        <Link href="/" className="button-secondary">
          Back to Home
        </Link>
      </div>
    </section>
  );
}

const policies = [
  ["Shipping", "Orders ship with tracking in 5-9 business days after processing."],
  ["Returns", "Eligible unused items can be returned within 30 days in original packaging."],
  ["Inspection", "Returned items are inspected before refund approval to keep standards fair."],
  ["Support", "Questions about fit, setup, or defects are handled by email with order context."],
];

export default function ShippingReturnsPage() {
  return (
    <section className="container py-16">
      <p className="eyebrow">Shipping & Returns</p>
      <h1 className="mt-4 max-w-4xl text-6xl font-semibold tracking-tight">
        Clear expectations before the order is placed.
      </h1>
      <div className="mt-14 grid gap-4 md:grid-cols-2">
        {policies.map(([title, copy]) => (
          <div key={title} className="border hairline p-8">
            <h2 className="text-2xl font-medium">{title}</h2>
            <p className="mt-10 text-sm leading-6 text-neutral-600">{copy}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

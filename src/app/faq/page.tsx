const faqs = [
  ["How are products selected?", "We prioritize repeat usefulness, restrained design, supplier reliability, and clear customer expectations."],
  ["Is this a real checkout?", "The frontend includes a deployable checkout mockup. It is structured to connect cleanly to Stripe, Shopify, or another payment backend."],
  ["How long does shipping take?", "Typical tracked delivery is 5-9 business days after processing, depending on destination and product source."],
  ["Can I return an item?", "Unused eligible products can be returned within 30 days in original packaging."],
  ["Do you use fake urgency?", "No. The site avoids countdowns, inflated claims, and pressure mechanics."],
];

export default function FAQPage() {
  return (
    <section className="container py-16">
      <p className="eyebrow">FAQ</p>
      <h1 className="mt-4 text-6xl font-semibold tracking-tight">Plain answers.</h1>
      <div className="mt-12 divide-y hairline border-y hairline">
        {faqs.map(([question, answer]) => (
          <details key={question} className="group py-7">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-xl font-medium">
              {question}
              <span className="text-2xl transition group-open:rotate-45">+</span>
            </summary>
            <p className="mt-5 max-w-2xl text-neutral-600">{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export default function AboutPage() {
  return (
    <section className="container py-16">
      <div className="max-w-4xl">
        <p className="eyebrow">About</p>
        <h1 className="mt-4 text-6xl font-semibold tracking-tight">
          We select useful objects with a stricter eye.
        </h1>
        <p className="mt-8 text-xl leading-9 text-neutral-600">
          Great Human Inventions is built around a simple belief: the best daily products
          remove friction without asking for attention. We look for clear function,
          restrained form, reliable sourcing, and materials that feel appropriate to the use.
        </p>
      </div>
      <div className="mt-16 grid border-y hairline md:grid-cols-3">
        {["Usefulness", "Restraint", "Accountability"].map((item) => (
          <div key={item} className="border-b hairline p-8 md:border-b-0 md:border-r last:md:border-r-0">
            <h2 className="text-2xl font-medium">{item}</h2>
            <p className="mt-16 text-sm leading-6 text-neutral-600">
              {item === "Usefulness" &&
                "Every listing begins with a problem that appears often enough to matter."}
              {item === "Restraint" &&
                "The product, copy, and interface stay calm so the decision stays clear."}
              {item === "Accountability" &&
                "Shipping, returns, and quality expectations are stated plainly before checkout."}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

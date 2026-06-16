export default function ContactPage() {
  return (
    <section className="container grid gap-12 py-16 lg:grid-cols-[0.8fr_1.2fr]">
      <div>
        <p className="eyebrow">Contact</p>
        <h1 className="mt-4 text-6xl font-semibold tracking-tight">A quiet line to the studio.</h1>
        <p className="mt-6 text-lg leading-8 text-neutral-600">
          For order questions, product recommendations, or sourcing notes, send a concise message.
        </p>
      </div>
      <form className="grid gap-4 border hairline p-6">
        <input className="border hairline px-4 py-4 outline-none focus:border-black" placeholder="Name" />
        <input className="border hairline px-4 py-4 outline-none focus:border-black" placeholder="Email" />
        <textarea className="min-h-44 border hairline px-4 py-4 outline-none focus:border-black" placeholder="Message" />
        <button type="button" className="button-primary w-full sm:w-fit">
          Send Message
        </button>
      </form>
    </section>
  );
}

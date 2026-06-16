import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t hairline bg-black text-white">
      <div className="container grid gap-12 py-14 md:grid-cols-[1.3fr_1fr_1fr]">
        <div>
          <p className="text-sm font-semibold tracking-[0.16em] uppercase">
            Great Human Inventions
          </p>
          <p className="mt-5 max-w-sm text-sm leading-6 text-neutral-400">
            Everyday objects, redesigned for better living. Selected with restraint,
            tested for usefulness, and presented without noise.
          </p>
        </div>
        <div className="grid gap-3 text-sm text-neutral-300">
          <Link href="/shop">Shop</Link>
          <Link href="/about">About</Link>
          <Link href="/shipping-returns">Shipping & Returns</Link>
          <Link href="/faq">FAQ</Link>
        </div>
        <div className="text-sm text-neutral-400">
          <p className="text-white">Secure checkout</p>
          <p className="mt-3 leading-6">
            Encrypted payments, tracked shipping, and 30-day returns on eligible items.
          </p>
          <p className="mt-4 leading-4">
            © {new Date().getFullYear()} Great Human Inventions. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
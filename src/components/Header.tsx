import Link from "next/link";

const links = [
  { href: "/shop", label: "Shop" },
  { href: "/about", label: "About" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b hairline bg-white/90 backdrop-blur-xl">
      <div className="container flex h-16 items-center justify-between gap-4">
        <Link href="/" className="text-sm font-semibold tracking-[0.16em] uppercase">
          Great Human Inventions
        </Link>
        <nav className="hidden items-center gap-8 text-sm text-neutral-700 md:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="transition hover:text-black">
              {link.label}
            </Link>
          ))}
        </nav>
        <Link
          href="/cart"
          aria-label="Open cart"
          className="group inline-flex h-10 w-10 items-center justify-center border border-black transition hover:bg-black"
        >
          <span className="relative h-4 w-4 border border-black transition group-hover:border-white">
            <span className="absolute -top-2 left-1/2 h-3 w-2 -translate-x-1/2 rounded-t-full border border-b-0 border-black transition group-hover:border-white" />
          </span>
        </Link>
      </div>
      <nav className="container flex h-11 items-center gap-6 overflow-x-auto border-t hairline text-xs text-neutral-600 md:hidden">
        {links.map((link) => (
          <Link key={link.href} href={link.href} className="shrink-0">
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}

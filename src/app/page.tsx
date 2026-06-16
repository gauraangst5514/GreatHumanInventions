import Image from "next/image";
import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { fetchProducts, collections } from "@/lib/products";

const reviews = [
  "It looks like a design object, but I use it every morning.",
  "Nothing here feels random. The edit is tight and genuinely useful.",
  "The packaging, shipping, and product quality all felt considered.",
];

export default async function Home() {
  const products = await fetchProducts();

  return (
    <>
      <section className="min-h-[calc(100vh-4rem)] border-b hairline bg-white">
        <div className="container grid min-h-[calc(100vh-4rem)] items-center gap-10 py-12 lg:grid-cols-[0.92fr_1.08fr]">
          <div className="max-w-2xl">
            <p className="eyebrow">Curated useful objects</p>
            <h1 className="mt-5 text-6xl font-semibold leading-[0.92] tracking-tight sm:text-7xl lg:text-8xl">
              Great Human Inventions
            </h1>
            <p className="mt-7 max-w-lg text-xl leading-8 text-neutral-700">
              Everyday objects, redesigned for better living.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/shop" className="button-primary">
                Discover Useful Inventions
              </Link>
              <Link href="/about" className="button-secondary">
                Our Selection Standard
              </Link>
            </div>
            <div className="mt-10 grid max-w-lg grid-cols-3 gap-3 text-xs text-neutral-600">
              <span className="border hairline p-3">Secure checkout</span>
              <span className="border hairline p-3">Tracked shipping</span>
              <span className="border hairline p-3">30-day returns</span>
            </div>
          </div>
          <div className="relative aspect-[16/10] overflow-hidden bg-black lg:aspect-[4/5]">
            <Image
              src="/lifestyle/hero-products.png"
              alt="Black and white editorial arrangement of useful everyday products."
              fill
              priority
              sizes="(min-width: 1024px) 52vw, 100vw"
              className="object-cover grayscale"
            />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-black/75 to-transparent p-6 text-white">
              <p className="max-w-xs text-sm leading-6 text-neutral-200">
                A precise edit of daily tools chosen for function, restraint, and material presence.
              </p>
              <span className="hidden font-mono text-xs uppercase tracking-[0.14em] sm:block">
                Edit 01
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="container py-20">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">Featured Products</p>
            <h2 className="mt-3 text-4xl font-semibold tracking-tight md:text-5xl">
              Objects with a reason to exist.
            </h2>
          </div>
          <Link href="/shop" className="button-secondary">
            Shop The Collection
          </Link>
        </div>
        <div className="mt-12 grid gap-10 md:grid-cols-3">
          {products.slice(0, 3).map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      </section>

      <section className="border-y hairline bg-black text-white">
        <div className="container grid gap-10 py-20 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="eyebrow text-neutral-400">Why these inventions matter</p>
            <h2 className="mt-4 text-4xl font-semibold tracking-tight md:text-5xl">
              Better daily living is usually quiet.
            </h2>
          </div>
          <div className="grid gap-5 sm:grid-cols-3">
            {["Useful first", "Visually restrained", "Quality checked"].map((title, index) => (
              <div key={title} className="border border-white/20 p-5">
                <p className="font-mono text-xs text-neutral-500">0{index + 1}</p>
                <h3 className="mt-10 text-xl font-medium">{title}</h3>
                <p className="mt-3 text-sm leading-6 text-neutral-400">
                  {index === 0 &&
                    "Each item solves a real daily inconvenience before it earns a place here."}
                  {index === 1 &&
                    "Black, white, metal, shadow, and silence. No disposable visual noise."}
                  {index === 2 &&
                    "We inspect materials, packaging, and seller reliability before listing."}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container py-20">
        <p className="eyebrow">Curated Collections</p>
        <div className="mt-8 grid border-y hairline md:grid-cols-3">
          {collections.map((collection) => (
            <Link
              href="/shop"
              key={collection.name}
              className="group border-b hairline p-8 transition hover:bg-neutral-100 md:border-b-0 md:border-r last:md:border-r-0"
            >
              <h3 className="text-3xl font-semibold tracking-tight">{collection.name}</h3>
              <p className="mt-20 text-sm leading-6 text-neutral-600">{collection.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="container grid gap-10 border-t hairline py-20 lg:grid-cols-[0.75fr_1.25fr]">
        <div>
          <p className="eyebrow">Social Proof</p>
          <h2 className="mt-4 text-4xl font-semibold tracking-tight">Calm approval.</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {reviews.map((review) => (
            <blockquote key={review} className="border hairline p-6 text-lg leading-8">
              "{review}"
              <footer className="mt-6 font-mono text-xs uppercase tracking-[0.14em] text-neutral-500">
                Verified customer
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      <section className="container py-20">
        <div className="grid gap-3 md:grid-cols-4">
          {products.map((product) => (
            <div key={product.slug} className="group aspect-square overflow-hidden bg-neutral-100">
              <Image
                src={product.image}
                alt={product.alt}
                width={700}
                height={700}
                className="image-lift h-full w-full object-cover grayscale"
              />
            </div>
          ))}
        </div>
      </section>

      <section className="container pb-24">
        <div className="bg-black px-6 py-16 text-center text-white sm:px-12">
          <p className="eyebrow text-neutral-400">Final edit</p>
          <h2 className="mx-auto mt-4 max-w-3xl text-5xl font-semibold tracking-tight">
            Find the one object that makes tomorrow run cleaner.
          </h2>
          <Link href="/shop" className="button-primary mt-8 border-white bg-white text-black hover:bg-neutral-200">
            Shop The Collection
          </Link>
        </div>
      </section>
    </>
  );
}

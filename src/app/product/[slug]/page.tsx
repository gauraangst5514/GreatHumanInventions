import Image from "next/image";
import { notFound } from "next/navigation";
import { AddToCart } from "@/components/AddToCart";
import { ProductCard } from "@/components/ProductCard";
import { fetchProduct, fetchProducts, formatPrice } from "@/lib/products";

// Dynamic rendering — products come from DB now
export const dynamic = "force-dynamic";

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [product, allProducts] = await Promise.all([fetchProduct(slug), fetchProducts()]);

  if (!product) {
    notFound();
  }

  const related = allProducts.filter((item) => item.slug !== product.slug).slice(0, 3);

  return (
    <section className="container py-16">
      <div className="grid gap-12 lg:grid-cols-[1.08fr_0.92fr]">
        <div className="grid gap-4 md:grid-cols-[1fr_1fr]">
          <div className="relative aspect-square overflow-hidden bg-neutral-100 md:col-span-2">
            <Image
              src={product.image}
              alt={product.alt}
              fill
              priority
              sizes="(min-width: 1024px) 58vw, 100vw"
              className="object-cover grayscale"
            />
          </div>
          <div className="aspect-square overflow-hidden bg-neutral-100">
            <Image src={product.image} alt="" width={700} height={700} className="h-full w-full object-cover grayscale" />
          </div>
          <div className="grid aspect-square place-items-center border hairline p-8">
            <p className="max-w-xs text-center text-2xl font-medium leading-tight">
              Useful enough for daily use. Quiet enough to keep in sight.
            </p>
          </div>
        </div>
        <div className="lg:sticky lg:top-28 lg:h-fit">
          <p className="eyebrow">{product.collection}</p>
          <h1 className="mt-4 text-5xl font-semibold tracking-tight">{product.name}</h1>
          <p className="mt-5 text-2xl">{formatPrice(product.price)}</p>
          <p className="mt-6 max-w-xl text-lg leading-8 text-neutral-600">
            {product.description}
          </p>
          <AddToCart product={product} />
          <div className="mt-10 grid gap-5 border-y hairline py-8">
            {product.benefits.map((benefit) => (
              <div key={benefit} className="flex items-center justify-between gap-6">
                <span>{benefit}</span>
                <span className="h-px flex-1 bg-neutral-200" />
              </div>
            ))}
          </div>
          <div className="mt-8 grid gap-4 text-sm leading-6 text-neutral-600 sm:grid-cols-2">
            <div className="border hairline p-5">
              <p className="font-medium text-black">Shipping</p>
              <p className="mt-2">Tracked delivery in 5-9 business days. Duties shown where applicable.</p>
            </div>
            <div className="border hairline p-5">
              <p className="font-medium text-black">Returns</p>
              <p className="mt-2">30-day returns on unused items in original packaging.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-20 grid gap-10 border-y hairline py-14 lg:grid-cols-3">
        <div>
          <p className="eyebrow">Reviews</p>
          <h2 className="mt-4 text-4xl font-semibold tracking-tight">
            {product.rating}/5 from {product.reviews} reviews
          </h2>
        </div>
        {["Beautifully quiet on my desk.", "The utility is immediate.", "Packaging felt premium and considered."].map(
          (review) => (
            <blockquote key={review} className="text-lg leading-8">
              "{review}"
              <footer className="mt-5 font-mono text-xs uppercase tracking-[0.14em] text-neutral-500">
                Verified review
              </footer>
            </blockquote>
          ),
        )}
      </div>

      <div className="mt-20">
        <p className="eyebrow">Related Products</p>
        <div className="mt-8 grid gap-10 md:grid-cols-3">
          {related.map((item) => (
            <ProductCard key={item.slug} product={item} />
          ))}
        </div>
      </div>
    </section>
  );
}

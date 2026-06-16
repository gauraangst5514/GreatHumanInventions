import { ProductCard } from "@/components/ProductCard";
import { fetchProducts } from "@/lib/products";

export default async function ShopPage() {
  const products = await fetchProducts();

  return (
    <section className="container py-16">
      <div className="grid gap-8 border-b hairline pb-12 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <p className="eyebrow">Shop</p>
          <h1 className="mt-4 text-6xl font-semibold tracking-tight">The collection.</h1>
        </div>
        <p className="max-w-2xl text-lg leading-8 text-neutral-600">
          A restrained edit of everyday products selected for clear utility, better form,
          and fewer compromises in daily life.
        </p>
      </div>
      <div className="mt-10 flex flex-wrap gap-3 text-sm">
        {["All", "Desk", "Daily Carry", "Home Office", "Travel"].map((filter) => (
          <span key={filter} className="border border-black px-5 py-3">
            {filter}
          </span>
        ))}
      </div>
      <div className="mt-12 grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product.slug} product={product} />
        ))}
      </div>
    </section>
  );
}

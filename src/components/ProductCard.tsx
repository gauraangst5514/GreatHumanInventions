import Image from "next/image";
import Link from "next/link";
import { formatPrice, type Product } from "@/lib/products";

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link href={`/product/${product.slug}`} className="group block">
      <div className="aspect-square overflow-hidden bg-neutral-100">
        <Image
          src={product.image}
          alt={product.alt}
          width={900}
          height={900}
          className="image-lift h-full w-full object-cover grayscale"
        />
      </div>
      <div className="mt-5 flex items-start justify-between gap-6">
        <div>
          <p className="eyebrow">{product.collection}</p>
          <h3 className="mt-2 text-xl font-medium tracking-tight">{product.name}</h3>
          <p className="mt-2 max-w-sm text-sm leading-6 text-neutral-600">
            {product.summary}
          </p>
        </div>
        <p className="text-sm font-semibold">{formatPrice(product.price)}</p>
      </div>
    </Link>
  );
}

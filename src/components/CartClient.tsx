"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { formatPrice, products } from "@/lib/products";

type CartItem = { slug: string; quantity: number };

export function CartClient() {
  const [items, setItems] = useState<CartItem[]>(() => {
    if (typeof window === "undefined") {
      return [];
    }

    return JSON.parse(window.localStorage.getItem("ghi-cart") || "[]") as CartItem[];
  });

  function update(slug: string, quantity: number) {
    const next =
      quantity <= 0
        ? items.filter((item) => item.slug !== slug)
        : items.map((item) => (item.slug === slug ? { ...item, quantity } : item));
    setItems(next);
    window.localStorage.setItem("ghi-cart", JSON.stringify(next));
  }

  const enriched = items
    .map((item) => ({ ...item, product: products.find((product) => product.slug === item.slug) }))
    .filter((item) => item.product);

  const subtotal = useMemo(
    () => enriched.reduce((sum, item) => sum + item.product!.price * item.quantity, 0),
    [enriched],
  const shippingCost = subtotal >= 100 ? 0 : 10;
  const total = subtotal + shippingCost;

  if (enriched.length === 0) {
    return (
      <section className="container py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">Cart</p>
          <h1 className="mt-4 text-5xl font-semibold tracking-tight">Your cart is clear.</h1>
          <p className="mt-5 text-neutral-600">
            Build a quieter routine with objects selected for daily use.
          </p>
          <Link href="/shop" className="button-primary mt-8">
            Shop The Collection
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="container grid gap-12 py-16 lg:grid-cols-[1fr_420px]">
      <div>
        <p className="eyebrow">Cart</p>
        <h1 className="mt-4 text-5xl font-semibold tracking-tight">Review your order.</h1>
        <div className="mt-10 divide-y hairline border-y hairline">
          {enriched.map(({ product, quantity }) => (
            <div key={product!.slug} className="grid gap-5 py-6 sm:grid-cols-[140px_1fr_auto]">
              <Image
                src={product!.image}
                alt={product!.alt}
                width={300}
                height={300}
                className="aspect-square w-full bg-neutral-100 object-cover grayscale sm:w-36"
              />
              <div>
                <p className="eyebrow">{product!.collection}</p>
                <h2 className="mt-2 text-xl font-medium">{product!.name}</h2>
                <p className="mt-2 max-w-md text-sm leading-6 text-neutral-600">
                  {product!.summary}
                </p>
                <button
                  type="button"
                  onClick={() => update(product!.slug, 0)}
                  className="mt-4 text-sm underline underline-offset-4"
                >
                  Remove
                </button>
              </div>
              <div className="flex items-center gap-5 sm:block sm:text-right">
                <div className="inline-grid h-10 grid-cols-3 border border-black">
                  <button onClick={() => update(product!.slug, quantity - 1)} className="w-10">
                    -
                  </button>
                  <span className="grid w-10 place-items-center border-x border-black text-sm">
                    {quantity}
                  </span>
                  <button onClick={() => update(product!.slug, quantity + 1)} className="w-10">
                    +
                  </button>
                </div>
                <p className="mt-0 font-semibold sm:mt-4">
                  {formatPrice(product!.price * quantity)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
      <aside className="h-fit border border-black p-6">
        <h2 className="text-2xl font-medium tracking-tight">Order summary</h2>
        <div className="mt-6 space-y-4 text-sm">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          <div className="flex justify-between text-neutral-600">
            <span>Tracked shipping</span>
            <span>{shippingCost === 0 ? "Free" : formatPrice(shippingCost)}</span>
          </div>
          <div className="flex justify-between border-t hairline pt-4 text-lg font-semibold">
            <span>Total</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
        </div>
        <Link href="/checkout" className="button-primary mt-7 w-full">
          Continue to Checkout
        </Link>
        <div className="mt-6 grid grid-cols-3 gap-2 text-center text-[0.7rem] uppercase tracking-[0.12em] text-neutral-600">
          <span className="border hairline py-3">Encrypted</span>
          <span className="border hairline py-3">Tracked</span>
          <span className="border hairline py-3">Returns</span>
        </div>
      </aside>
    </section>
  );
}

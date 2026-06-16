"use client";

import { useState } from "react";
import { formatPrice, type Product } from "@/lib/products";

export function AddToCart({ product }: { product: Product }) {
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  function add() {
    const current = JSON.parse(localStorage.getItem("ghi-cart") || "[]") as {
      slug: string;
      quantity: number;
    }[];
    const existing = current.find((item) => item.slug === product.slug);
    const next = existing
      ? current.map((item) =>
          item.slug === product.slug
            ? { ...item, quantity: item.quantity + quantity }
            : item,
        )
      : [...current, { slug: product.slug, quantity }];
    localStorage.setItem("ghi-cart", JSON.stringify(next));
    setAdded(true);
    window.dispatchEvent(new Event("storage"));
  }

  return (
    <div className="mt-8">
      <div className="flex items-center gap-4">
        <div className="grid h-13 grid-cols-3 border border-black">
          <button
            type="button"
            aria-label="Decrease quantity"
            onClick={() => setQuantity((value) => Math.max(1, value - 1))}
            className="w-12 text-xl transition hover:bg-neutral-100"
          >
            -
          </button>
          <span className="grid w-12 place-items-center border-x border-black text-sm">
            {quantity}
          </span>
          <button
            type="button"
            aria-label="Increase quantity"
            onClick={() => setQuantity((value) => value + 1)}
            className="w-12 text-xl transition hover:bg-neutral-100"
          >
            +
          </button>
        </div>
        <button type="button" onClick={add} className="button-primary flex-1">
          Add to Cart · {formatPrice(product.price * quantity)}
        </button>
      </div>
      <p className="mt-4 min-h-6 text-sm text-neutral-600">
        {added ? "Added. Your cart is ready whenever you are." : "Ships tracked. Returns accepted within 30 days."}
      </p>
    </div>
  );
}

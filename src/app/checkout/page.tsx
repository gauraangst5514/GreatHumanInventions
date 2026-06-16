"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { formatPrice, products as mockProducts } from "@/lib/products";

type CartItem = { slug: string; quantity: number };

type CheckoutItem = {
  slug: string;
  name: string;
  price: number;
  quantity: number;
};

const USD_TO_INR = 83;

export default function CheckoutPage() {
  const router = useRouter();

  // Read cart from localStorage
  const [cartItems] = useState<CartItem[]>(() => {
    if (typeof window === "undefined") return [];
    return JSON.parse(window.localStorage.getItem("ghi-cart") || "[]");
  });

  const enriched = useMemo<CheckoutItem[]>(() => {
    return cartItems
      .map((item) => {
        const product = mockProducts.find((p) => p.slug === item.slug);
        if (!product) return null;
        return { slug: item.slug, name: product.name, price: product.price, quantity: item.quantity };
      })
      .filter(Boolean) as CheckoutItem[];
  }, [cartItems]);

  const subtotalUSD = enriched.reduce((s, i) => s + i.price * i.quantity, 0);
  const subtotalINR = subtotalUSD * USD_TO_INR;

  // Form state
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    pincode: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  function set(field: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!form.name || !form.email || !form.address || !form.city || !form.pincode) {
      setError("Please fill in all required fields.");
      return;
    }
    if (enriched.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: form.name,
          customerEmail: form.email,
          customerPhone: form.phone,
          shippingAddress: `${form.address}, ${form.city} ${form.pincode}`,
          total: subtotalINR,
          items: enriched.map((i) => ({
            slug: i.slug,
            name: i.name,
            price: i.price * USD_TO_INR,
            quantity: i.quantity,
          })),
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to place order");
      }

      const { order } = await res.json();

      // Clear cart
      window.localStorage.removeItem("ghi-cart");

      // Redirect to confirmation
      router.push(`/order-confirmation/${order.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setSubmitting(false);
    }
  }

  if (enriched.length === 0) {
    return (
      <section className="container py-24 text-center">
        <p className="eyebrow">Checkout</p>
        <h1 className="mt-4 text-5xl font-semibold tracking-tight">Your cart is empty.</h1>
        <p className="mt-5 text-neutral-600">Add products before checking out.</p>
        <Link href="/shop" className="button-primary mt-8">
          Shop The Collection
        </Link>
      </section>
    );
  }

  return (
    <section className="container grid gap-12 py-16 lg:grid-cols-[1fr_420px]">
      {/* Checkout form */}
      <div>
        <p className="eyebrow">Checkout</p>
        <h1 className="mt-4 text-5xl font-semibold tracking-tight">Complete your order.</h1>

        <form onSubmit={handleSubmit} className="mt-10 grid gap-8" noValidate>
          {/* Contact */}
          <fieldset className="border hairline p-6">
            <legend className="px-2 font-mono text-xs uppercase tracking-[0.14em]">
              01 Contact
            </legend>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <input
                className="border hairline px-4 py-4 outline-none focus:border-black sm:col-span-2"
                placeholder="Full name *"
                value={form.name}
                onChange={set("name")}
                required
                id="checkout-name"
              />
              <input
                className="border hairline px-4 py-4 outline-none focus:border-black"
                placeholder="Email address *"
                type="email"
                value={form.email}
                onChange={set("email")}
                required
                id="checkout-email"
              />
              <input
                className="border hairline px-4 py-4 outline-none focus:border-black"
                placeholder="Phone number"
                type="tel"
                value={form.phone}
                onChange={set("phone")}
                id="checkout-phone"
              />
            </div>
          </fieldset>

          {/* Shipping address */}
          <fieldset className="border hairline p-6">
            <legend className="px-2 font-mono text-xs uppercase tracking-[0.14em]">
              02 Shipping Address
            </legend>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <input
                className="border hairline px-4 py-4 outline-none focus:border-black sm:col-span-2"
                placeholder="Street address *"
                value={form.address}
                onChange={set("address")}
                required
                id="checkout-address"
              />
              <input
                className="border hairline px-4 py-4 outline-none focus:border-black"
                placeholder="City *"
                value={form.city}
                onChange={set("city")}
                required
                id="checkout-city"
              />
              <input
                className="border hairline px-4 py-4 outline-none focus:border-black"
                placeholder="PIN code *"
                value={form.pincode}
                onChange={set("pincode")}
                required
                id="checkout-pincode"
              />
            </div>
          </fieldset>

          {/* Payment note */}
          <fieldset className="border hairline p-6">
            <legend className="px-2 font-mono text-xs uppercase tracking-[0.14em]">
              03 Payment
            </legend>
            <div className="mt-4 rounded-sm border border-neutral-200 bg-neutral-50 p-4 text-sm leading-6 text-neutral-600">
              <p className="font-medium text-black">Payment gateway coming soon.</p>
              <p className="mt-1">
                Your order will be created with <strong>payment pending</strong> status.
                Razorpay / PhonePe integration will be wired next — we will reach out to confirm payment.
              </p>
            </div>
          </fieldset>

          {error && (
            <p className="border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="button-primary w-full sm:w-fit"
            style={{ opacity: submitting ? 0.6 : 1 }}
          >
            {submitting ? "Placing order…" : "Place Order"}
          </button>
        </form>
      </div>

      {/* Order summary */}
      <aside className="h-fit border border-black p-6">
        <h2 className="text-2xl font-medium tracking-tight">Order Summary</h2>
        <div className="mt-6 divide-y hairline">
          {enriched.map((item) => (
            <div key={item.slug} className="flex justify-between gap-4 py-4 text-sm">
              <span>
                {item.name}
                <span className="ml-1 text-neutral-500">×{item.quantity}</span>
              </span>
              <span className="font-medium">{formatPrice(item.price * item.quantity)}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 space-y-3 border-t hairline pt-4 text-sm">
          <div className="flex justify-between">
            <span>Subtotal (USD)</span>
            <span>{formatPrice(subtotalUSD)}</span>
          </div>
          <div className="flex justify-between text-neutral-500">
            <span>Approx. (INR)</span>
            <span>
              {new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(subtotalINR)}
            </span>
          </div>
          <div className="flex justify-between border-t hairline pt-3 text-base font-semibold">
            <span>Total</span>
            <span>{formatPrice(subtotalUSD)}</span>
          </div>
        </div>
        <div className="mt-6 grid grid-cols-3 gap-2 text-center text-[0.7rem] uppercase tracking-[0.12em] text-neutral-600">
          <span className="border hairline py-3">Encrypted</span>
          <span className="border hairline py-3">Tracked</span>
          <span className="border hairline py-3">Returns</span>
        </div>
      </aside>
    </section>
  );
}

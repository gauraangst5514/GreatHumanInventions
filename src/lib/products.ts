// ── Types ───────────────────────────────────────────────────────────────────

export type Product = {
  slug: string;
  name: string;
  price: number;
  collection: string;
  image: string;
  alt: string;
  summary: string;
  description: string;
  benefits: string[];
  details: string[];
  rating: number;
  reviews: number;
};

// ── Mock data (fallback when DATABASE_URL is not set) ───────────────────────

export const products: Product[] = [
  {
    slug: "magnetic-cable-dock",
    name: "Magnetic Cable Dock",
    price: 42,
    collection: "Desk",
    image: "/products/magnetic-cable-dock.png",
    alt: "Monochrome studio product photo of a magnetic charging cable dock.",
    summary: "One precise home for the cables you reach for every day.",
    description:
      "A weighted magnetic dock that keeps charging tips visible, aligned, and ready without visual noise.",
    benefits: ["Reduces desk clutter", "Weighted one-hand use", "Works across common tips"],
    details: ["Matte polymer body", "Machined metal accents", "Ships in recyclable packaging"],
    rating: 4.9,
    reviews: 128,
  },
  {
    slug: "axis-task-light",
    name: "Axis Task Light",
    price: 118,
    collection: "Home Office",
    image: "/products/axis-task-light.png",
    alt: "Monochrome studio product photo of a slim adjustable desk task light.",
    summary: "A slim task light designed to disappear until focus is needed.",
    description:
      "A low-profile adjustable lamp with clear directional light, quiet movement, and a compact footprint.",
    benefits: ["Focused warm-white lighting", "Folds flat after use", "Stable metal base"],
    details: ["Three brightness levels", "USB-C powered", "Two-year quality promise"],
    rating: 4.8,
    reviews: 94,
  },
  {
    slug: "facet-insulated-bottle",
    name: "Facet Insulated Bottle",
    price: 54,
    collection: "Daily Carry",
    image: "/products/facet-bottle.png",
    alt: "Monochrome studio product photo of a black faceted insulated bottle.",
    summary: "A tactile bottle with a sculptural grip and day-long temperature control.",
    description:
      "A durable insulated bottle shaped for easier holding, cleaner bags, and quieter routines.",
    benefits: ["Keeps drinks cold for 24 hours", "Textured grip surface", "Leak-resistant cap"],
    details: ["Double-wall stainless steel", "BPA-free interior", "Dishwasher-safe cap"],
    rating: 4.7,
    reviews: 171,
  },
  {
    slug: "fold-flat-device-stand",
    name: "Fold-Flat Device Stand",
    price: 38,
    collection: "Travel",
    image: "/lifestyle/hero-products.png",
    alt: "Monochrome editorial image with a foldable stand and useful lifestyle products.",
    summary: "A pocketable stand that turns any surface into a better workstation.",
    description:
      "A rigid folding stand for phones and tablets, chosen for balance, viewing angle, and packability.",
    benefits: ["Seven viewing angles", "Folds to 8mm", "Holds phones and small tablets"],
    details: ["Brushed alloy construction", "Silicone contact pads", "Travel sleeve included"],
    rating: 4.9,
    reviews: 76,
  },
];

export const collections = [
  {
    name: "Desk",
    description: "Objects that restore order and focus to the work surface.",
  },
  {
    name: "Daily Carry",
    description: "Portable tools with better form, cleaner movement, and less friction.",
  },
  {
    name: "Home Office",
    description: "Quiet upgrades for light, posture, charging, and routine.",
  },
];

// ── Sync helpers (used in places that can't await) ─────────────────────────

export function getProduct(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function formatPrice(price: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(price);
}

// ── Async helpers (used in server components + API routes) ─────────────────
// These fetch from the local API so both dev and prod work identically.
// Falls back to mock data automatically when DATABASE_URL is not configured.

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");

export async function fetchProducts(collection?: string): Promise<Product[]> {
  try {
    const url = collection
      ? `${SITE_URL}/api/products?collection=${encodeURIComponent(collection)}`
      : `${SITE_URL}/api/products`;
    const res = await fetch(url, { next: { revalidate: 60 } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return data.products as Product[];
  } catch {
    // Silently fall back to mock data (DATABASE_URL not configured yet)
    return collection ? products.filter((p) => p.collection === collection) : products;
  }
}

export async function fetchProduct(slug: string): Promise<Product | null> {
  try {
    const res = await fetch(`${SITE_URL}/api/products/${slug}`, {
      next: { revalidate: 60 },
    });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return data.product as Product;
  } catch {
    return getProduct(slug) ?? null;
  }
}

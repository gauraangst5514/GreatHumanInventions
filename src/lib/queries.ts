/**
 * Typed query helpers for Great Human Inventions.
 *
 * All functions talk to Supabase via the `sql` singleton.
 * When DATABASE_URL is not set they throw — callers in API routes
 * should catch and return an appropriate error response.
 */

import sql from "@/lib/db";
import type { Product } from "@/lib/products";

// ── Row shapes returned from Postgres ─────────────────────────────────────

export type OrderItem = {
  slug: string;
  name: string;
  price: number;
  quantity: number;
};

export type OrderRow = {
  id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: string;
  total: number;
  payment_status: "pending" | "paid" | "refunded";
  gateway: string;
  fulfillment: "new" | "packed" | "shipped" | "delivered" | "returned";
  tracking_number: string | null;
  carrier: string | null;
  items: OrderItem[];
  created_at: string;
};

// ── Converters ──────────────────────────────────────────────────────────────

function rowToProduct(row: Record<string, unknown>): Product {
  return {
    slug: row.slug as string,
    name: row.name as string,
    price: row.price as number,
    collection: row.collection as string,
    image: row.image as string,
    alt: row.alt as string,
    summary: row.summary as string,
    description: row.description as string,
    benefits: row.benefits as string[],
    details: row.details as string[],
    rating: Number(row.rating),
    reviews: row.reviews as number,
  };
}

// ── Product queries ─────────────────────────────────────────────────────────

export async function dbGetProducts(collection?: string): Promise<Product[]> {
  const rows = collection
    ? await sql`
        SELECT * FROM products
        WHERE status = 'active' AND collection = ${collection}
        ORDER BY created_at ASC
      `
    : await sql`
        SELECT * FROM products
        WHERE status = 'active'
        ORDER BY created_at ASC
      `;
  return rows.map(rowToProduct);
}

export async function dbGetAllProducts() {
  return sql`SELECT * FROM products ORDER BY created_at ASC`;
}

export async function dbGetProduct(slug: string): Promise<Product | null> {
  const rows = await sql`SELECT * FROM products WHERE slug = ${slug} LIMIT 1`;
  if (rows.length === 0) return null;
  return rowToProduct(rows[0] as Record<string, unknown>);
}

export async function dbCreateProduct(data: {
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
  inventory: number;
  status: string;
  supplier: string;
  margin: number;
}) {
  const [row] = await sql`
    INSERT INTO products
      (slug, name, price, collection, image, alt, summary, description, benefits, details, inventory, status, supplier, margin)
    VALUES
      (${data.slug}, ${data.name}, ${data.price}, ${data.collection},
       ${data.image}, ${data.alt}, ${data.summary}, ${data.description},
       ${data.benefits}, ${data.details}, ${data.inventory}, ${data.status},
       ${data.supplier}, ${data.margin})
    RETURNING *
  `;
  return row;
}

export async function dbUpdateProduct(
  slug: string,
  data: Partial<{
    name: string;
    price: number;
    collection: string;
    inventory: number;
    status: string;
    supplier: string;
    margin: number;
  }>,
) {
  // Build update dynamically using sql template
  const [row] = await sql`
    UPDATE products SET
      name        = COALESCE(${data.name ?? null}, name),
      price       = COALESCE(${data.price ?? null}, price),
      collection  = COALESCE(${data.collection ?? null}, collection),
      inventory   = COALESCE(${data.inventory ?? null}, inventory),
      status      = COALESCE(${data.status ?? null}, status),
      supplier    = COALESCE(${data.supplier ?? null}, supplier),
      margin      = COALESCE(${data.margin ?? null}, margin)
    WHERE slug = ${slug}
    RETURNING *
  `;
  return row;
}

export async function dbDeleteProduct(slug: string) {
  await sql`DELETE FROM products WHERE slug = ${slug}`;
}

// ── Order queries ───────────────────────────────────────────────────────────

export async function dbGetOrders(): Promise<OrderRow[]> {
  const rows = await sql`SELECT * FROM orders ORDER BY created_at DESC`;
  return rows as unknown as OrderRow[];
}

export async function dbGetOrder(id: string): Promise<OrderRow | null> {
  const rows = await sql`SELECT * FROM orders WHERE id = ${id} LIMIT 1`;
  return rows.length ? (rows[0] as unknown as OrderRow) : null;
}

export async function dbCreateOrder(data: {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  total: number;
  items: OrderItem[];
}): Promise<OrderRow> {
  // Generate order ID: GHI-XXXXX
  const countRows = await sql`SELECT COUNT(*) AS cnt FROM orders`;
  const count = Number((countRows[0] as { cnt: string }).cnt);
  const id = `GHI-${String(24020 + count).padStart(5, "0")}`;

  // Upsert customer
  await sql`
    INSERT INTO customers (id, name, email, phone)
    VALUES (
      ${"CUST-" + String(count + 1).padStart(3, "0")},
      ${data.customerName},
      ${data.customerEmail},
      ${data.customerPhone}
    )
    ON CONFLICT (email) DO UPDATE SET
      name  = EXCLUDED.name,
      phone = EXCLUDED.phone
  `;

  const [row] = await sql`
    INSERT INTO orders
      (id, customer_name, customer_email, customer_phone, shipping_address, total, items)
    VALUES
      (${id}, ${data.customerName}, ${data.customerEmail},
       ${data.customerPhone}, ${data.shippingAddress},
       ${data.total}, ${JSON.stringify(data.items)})
    RETURNING *
  `;
  return row as unknown as OrderRow;
}

export async function dbUpdateOrder(
  id: string,
  data: Partial<{
    fulfillment: string;
    payment_status: string;
    gateway: string;
    tracking_number: string;
    carrier: string;
  }>,
) {
  const [row] = await sql`
    UPDATE orders SET
      fulfillment     = COALESCE(${data.fulfillment     ?? null}, fulfillment),
      payment_status  = COALESCE(${data.payment_status  ?? null}, payment_status),
      gateway         = COALESCE(${data.gateway         ?? null}, gateway),
      tracking_number = COALESCE(${data.tracking_number ?? null}, tracking_number),
      carrier         = COALESCE(${data.carrier         ?? null}, carrier)
    WHERE id = ${id}
    RETURNING *
  `;
  return row;
}

// ── Customer queries ────────────────────────────────────────────────────────

export async function dbGetCustomers() {
  return sql`SELECT * FROM customers ORDER BY created_at DESC`;
}

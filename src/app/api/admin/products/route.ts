import { NextRequest, NextResponse } from "next/server";
import {
  dbGetAllProducts,
  dbCreateProduct,
  dbUpdateProduct,
  dbDeleteProduct,
} from "@/lib/queries";

const DB_READY = !!process.env.DATABASE_URL;

/** GET /api/admin/products — full product list including drafts/archived */
export async function GET() {
  if (!DB_READY) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }
  try {
    const products = await dbGetAllProducts();
    return NextResponse.json({ products });
  } catch (err) {
    console.error("[GET /api/admin/products]", err);
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
  }
}

/** POST /api/admin/products — create a new product */
export async function POST(request: NextRequest) {
  if (!DB_READY) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }
  try {
    const body = await request.json();
    const product = await dbCreateProduct(body);
    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/admin/products]", err);
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}

/** PATCH /api/admin/products — update a product (slug in body) */
export async function PATCH(request: NextRequest) {
  if (!DB_READY) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }
  try {
    const body = await request.json();
    const { slug, ...updates } = body;
    if (!slug) {
      return NextResponse.json({ error: "slug is required" }, { status: 400 });
    }
    const product = await dbUpdateProduct(slug, updates);
    return NextResponse.json({ product });
  } catch (err) {
    console.error("[PATCH /api/admin/products]", err);
    return NextResponse.json({ error: "Failed to update product" }, { status: 500 });
  }
}

/** DELETE /api/admin/products — delete a product (slug in body) */
export async function DELETE(request: NextRequest) {
  if (!DB_READY) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }
  try {
    const body = await request.json();
    const { slug } = body;
    if (!slug) {
      return NextResponse.json({ error: "slug is required" }, { status: 400 });
    }
    await dbDeleteProduct(slug);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[DELETE /api/admin/products]", err);
    return NextResponse.json({ error: "Failed to delete product" }, { status: 500 });
  }
}

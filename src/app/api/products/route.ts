import { NextRequest, NextResponse } from "next/server";
import { dbGetProducts, dbCreateProduct } from "@/lib/queries";
import { products as mockProducts } from "@/lib/products";

const DB_READY = !!process.env.DATABASE_URL;

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const collection = searchParams.get("collection") ?? undefined;

  if (!DB_READY) {
    // Graceful fallback — mock data while Supabase is not yet configured
    const filtered = collection
      ? mockProducts.filter((p) => p.collection === collection)
      : mockProducts;
    return NextResponse.json({ products: filtered, source: "mock" });
  }

  try {
    const products = await dbGetProducts(collection);
    return NextResponse.json({ products, source: "database" });
  } catch (err) {
    console.error("[GET /api/products]", err);
    return NextResponse.json(
      { error: "Failed to fetch products" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  if (!DB_READY) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  try {
    const body = await request.json();
    const product = await dbCreateProduct(body);
    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/products]", err);
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}

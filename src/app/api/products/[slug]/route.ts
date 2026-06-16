import { NextRequest, NextResponse } from "next/server";
import { dbGetProduct } from "@/lib/queries";
import { getProduct as getMockProduct } from "@/lib/products";

const DB_READY = !!process.env.DATABASE_URL;

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;

  if (!DB_READY) {
    const product = getMockProduct(slug);
    if (!product) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ product, source: "mock" });
  }

  try {
    const product = await dbGetProduct(slug);
    if (!product) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ product, source: "database" });
  } catch (err) {
    console.error(`[GET /api/products/${slug}]`, err);
    return NextResponse.json({ error: "Failed to fetch product" }, { status: 500 });
  }
}

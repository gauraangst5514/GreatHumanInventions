import { NextRequest, NextResponse } from "next/server";
import { dbGetOrders, dbCreateOrder } from "@/lib/queries";

const DB_READY = !!process.env.DATABASE_URL;

export async function GET() {
  if (!DB_READY) {
    return NextResponse.json({ orders: [], source: "mock" });
  }

  try {
    const orders = await dbGetOrders();
    return NextResponse.json({ orders, source: "database" });
  } catch (err) {
    console.error("[GET /api/orders]", err);
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (!DB_READY) {
    return NextResponse.json(
      { error: "Database not configured. Add DATABASE_URL to .env.local." },
      { status: 503 },
    );
  }

  try {
    const body = await request.json();

    const { customerName, customerEmail, customerPhone, shippingAddress, total, items } = body;

    if (!customerName || !customerEmail || !total || !items?.length) {
      return NextResponse.json(
        { error: "Missing required fields: customerName, customerEmail, total, items" },
        { status: 400 },
      );
    }

    const order = await dbCreateOrder({
      customerName,
      customerEmail,
      customerPhone: customerPhone ?? "",
      shippingAddress: shippingAddress ?? "",
      total,
      items,
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/orders]", err);
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
  }
}

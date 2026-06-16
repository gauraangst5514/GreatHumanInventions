import { NextRequest, NextResponse } from "next/server";
import { dbGetOrder, dbUpdateOrder } from "@/lib/queries";

const DB_READY = !!process.env.DATABASE_URL;

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  if (!DB_READY) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  try {
    const order = await dbGetOrder(id);
    if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
    return NextResponse.json({ order });
  } catch (err) {
    console.error(`[GET /api/orders/${id}]`, err);
    return NextResponse.json({ error: "Failed to fetch order" }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  if (!DB_READY) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  try {
    const body = await request.json();
    const { fulfillment, payment_status, gateway, tracking_number, carrier } = body;
    const order = await dbUpdateOrder(id, {
      fulfillment,
      payment_status,
      gateway,
      tracking_number,
      carrier,
    });
    return NextResponse.json({ order });
  } catch (err) {
    console.error(`[PATCH /api/orders/${id}]`, err);
    return NextResponse.json({ error: "Failed to update order" }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import { initialCategories, initialOrders, initialProducts } from "@/lib/admin-data";

export async function GET() {
  return NextResponse.json({
    products: initialProducts.length,
    categories: initialCategories.length,
    orders: initialOrders.length,
    mode: "admin-mock-api",
    nextStep: "Replace mock data with authenticated database queries and payment/order webhooks.",
  });
}

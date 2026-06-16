// Types
export type AdminProduct = {
  id?: string;
  slug: string;
  name: string;
  price: number;
  collection: string;
  category: string;
  image: string;
  alt?: string;
  summary?: string;
  description?: string;
  benefits?: string[];
  details?: string[];
  inventory: number;
  status: "active" | "draft" | "archived" | "Active" | "Draft" | "Archived";
  supplier: string;
  margin: number;
};

export type AdminOrder = {
  id: string;
  customer: string;
  customerId: string;
  customer_name?: string;
  customer_email?: string;
  total: number;
  payment: "Paid" | "Pending" | "Refunded";
  payment_status?: string;
  gateway: "Razorpay" | "PhonePe" | "Manual" | string;
  fulfillment: "New" | "Packed" | "Shipped" | "Delivered" | "Returned" | string;
  date: string;
  created_at?: string;
  items: number | unknown[];
  trackingNumber?: string;
  tracking_number?: string;
  carrier?: string;
};

export type AdminCategory = {
  id: string;
  name: string;
  handle: string;
  products: number;
  visibility: "Visible" | "Hidden";
};

export type AdminCustomer = {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  totalOrders: number;
  totalSpend: number;
  joinDate: string;
  status: "Active" | "Inactive";
};

export type MonthlyRevenue = {
  month: string;
  revenue: number;
  orders: number;
};

// ── Storefront API base URL ─────────────────────────────────────────────────

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

// ── Fetch helpers ───────────────────────────────────────────────────────────

/** Fetch all products (including drafts) from the admin API */
export async function fetchAdminProducts(): Promise<AdminProduct[]> {
  try {
    const res = await fetch(`${SITE_URL}/api/admin/products`, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    // Normalise DB rows to AdminProduct shape
    return (data.products as Record<string, unknown>[]).map(normaliseProduct);
  } catch {
    return initialProducts; // fallback to mock while DB not connected
  }
}

/** Fetch all orders from the API */
export async function fetchAdminOrders(): Promise<AdminOrder[]> {
  try {
    const res = await fetch(`${SITE_URL}/api/orders`, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return (data.orders as Record<string, unknown>[]).map(normaliseOrder);
  } catch {
    return initialOrders; // fallback to mock while DB not connected
  }
}

function normaliseProduct(row: Record<string, unknown>): AdminProduct {
  return {
    id: (row.id as string) || `PRD-${String(row.slug).slice(0, 6)}`,
    slug: row.slug as string,
    name: row.name as string,
    price: row.price as number,
    collection: (row.collection as string) || "",
    category: (row.collection as string) || "",
    image: (row.image as string) || "/products/magnetic-cable-dock.png",
    alt: (row.alt as string) || "",
    summary: (row.summary as string) || "",
    description: (row.description as string) || "",
    benefits: (row.benefits as string[]) || [],
    details: (row.details as string[]) || [],
    inventory: (row.inventory as number) || 0,
    status: (row.status as AdminProduct["status"]) || "draft",
    supplier: (row.supplier as string) || "",
    margin: (row.margin as number) || 40,
  };
}

function normaliseOrder(row: Record<string, unknown>): AdminOrder {
  const payment = row.payment_status as string;
  const paymentNorm =
    payment === "paid" ? "Paid" : payment === "refunded" ? "Refunded" : "Pending";
  const fulfillment = row.fulfillment as string;
  const fulfillmentNorm =
    fulfillment === "new"
      ? "New"
      : fulfillment === "packed"
      ? "Packed"
      : fulfillment === "shipped"
      ? "Shipped"
      : fulfillment === "delivered"
      ? "Delivered"
      : fulfillment === "returned"
      ? "Returned"
      : (fulfillment as AdminOrder["fulfillment"]);

  const gateway = row.gateway as string;
  const gatewayNorm =
    gateway === "razorpay"
      ? "Razorpay"
      : gateway === "phonepe"
      ? "PhonePe"
      : gateway === "manual"
      ? "Manual"
      : gateway;

  return {
    id: row.id as string,
    customer: (row.customer_name as string) || "",
    customer_name: row.customer_name as string,
    customer_email: row.customer_email as string,
    customerId: "",
    total: row.total as number,
    payment: paymentNorm as AdminOrder["payment"],
    payment_status: payment,
    gateway: gatewayNorm,
    fulfillment: fulfillmentNorm,
    date: row.created_at
      ? new Date(row.created_at as string).toISOString().split("T")[0]
      : "",
    created_at: row.created_at as string,
    items: Array.isArray(row.items) ? row.items : (row.items as number) || 0,
    trackingNumber: row.tracking_number as string | undefined,
    tracking_number: row.tracking_number as string | undefined,
    carrier: row.carrier as string | undefined,
  };
}

// ── Mutation helpers (called from AdminDashboard client component) ───────────

export async function apiUpdateProduct(
  slug: string,
  updates: Partial<AdminProduct>,
): Promise<boolean> {
  try {
    const res = await fetch(`${SITE_URL}/api/admin/products`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug, ...updates }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function apiCreateProduct(data: AdminProduct): Promise<boolean> {
  try {
    const res = await fetch(`${SITE_URL}/api/admin/products`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function apiDeleteProduct(slug: string): Promise<boolean> {
  try {
    const res = await fetch(`${SITE_URL}/api/admin/products`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function apiUpdateOrder(
  id: string,
  updates: { fulfillment?: string; tracking_number?: string; carrier?: string },
): Promise<boolean> {
  try {
    const res = await fetch(`${SITE_URL}/api/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });
    return res.ok;
  } catch {
    return false;
  }
}

// ── Mock fallback data (shown when DATABASE_URL not yet configured) ──────────

export const initialProducts: AdminProduct[] = [
  {
    id: "PRD-1001",
    slug: "magnetic-cable-dock",
    name: "Magnetic Cable Dock",
    price: 42,
    collection: "Desk",
    category: "Desk",
    image: "/products/magnetic-cable-dock.png",
    inventory: 86,
    status: "Active",
    supplier: "Verified Supplier A",
    margin: 58,
  },
  {
    id: "PRD-1002",
    slug: "axis-task-light",
    name: "Axis Task Light",
    price: 118,
    collection: "Home Office",
    category: "Home Office",
    image: "/products/axis-task-light.png",
    inventory: 34,
    status: "Active",
    supplier: "Verified Supplier B",
    margin: 46,
  },
  {
    id: "PRD-1003",
    slug: "facet-insulated-bottle",
    name: "Facet Insulated Bottle",
    price: 54,
    collection: "Daily Carry",
    category: "Daily Carry",
    image: "/products/facet-bottle.png",
    inventory: 112,
    status: "Active",
    supplier: "Verified Supplier C",
    margin: 51,
  },
  {
    id: "PRD-1004",
    slug: "fold-flat-device-stand",
    name: "Fold-Flat Device Stand",
    price: 38,
    collection: "Travel",
    category: "Travel",
    image: "/lifestyle/hero-products.png",
    inventory: 18,
    status: "Draft",
    supplier: "Sourcing Review",
    margin: 49,
  },
];

export const initialOrders: AdminOrder[] = [
  {
    id: "GHI-24018",
    customer: "Aarav Mehta",
    customerId: "CUST-001",
    total: 9720,
    payment: "Paid",
    gateway: "Razorpay",
    fulfillment: "Shipped",
    date: "2026-05-26",
    items: 2,
    trackingNumber: "DELHVR8821047",
    carrier: "Delhivery",
  },
  {
    id: "GHI-24017",
    customer: "Nisha Rao",
    customerId: "CUST-002",
    total: 4450,
    payment: "Paid",
    gateway: "PhonePe",
    fulfillment: "Packed",
    date: "2026-05-26",
    items: 1,
  },
  {
    id: "GHI-24016",
    customer: "Kabir Sethi",
    customerId: "CUST-003",
    total: 3180,
    payment: "Pending",
    gateway: "Razorpay",
    fulfillment: "New",
    date: "2026-05-25",
    items: 1,
  },
];

export const analyticsData: MonthlyRevenue[] = [
  { month: "Dec", revenue: 18400, orders: 6 },
  { month: "Jan", revenue: 24700, orders: 9 },
  { month: "Feb", revenue: 19200, orders: 7 },
  { month: "Mar", revenue: 31500, orders: 12 },
  { month: "Apr", revenue: 28800, orders: 11 },
  { month: "May", revenue: 44990, orders: 16 },
];

export const initialCategories: AdminCategory[] = [
  { id: "CAT-01", name: "Desk", handle: "desk", products: 1, visibility: "Visible" },
  { id: "CAT-02", name: "Daily Carry", handle: "daily-carry", products: 1, visibility: "Visible" },
  { id: "CAT-03", name: "Home Office", handle: "home-office", products: 2, visibility: "Visible" },
  { id: "CAT-04", name: "Travel", handle: "travel", products: 1, visibility: "Hidden" },
];

export const initialCustomers: AdminCustomer[] = [
  {
    id: "CUST-001",
    name: "Aarav Mehta",
    email: "aarav.mehta@email.com",
    phone: "+91 98200 11234",
    city: "Mumbai",
    totalOrders: 2,
    totalSpend: 13220,
    joinDate: "2026-04-10",
    status: "Active",
  },
  {
    id: "CUST-002",
    name: "Nisha Rao",
    email: "nisha.rao@email.com",
    phone: "+91 99300 45678",
    city: "Bengaluru",
    totalOrders: 2,
    totalSpend: 16250,
    joinDate: "2026-03-22",
    status: "Active",
  },
];

export function formatINR(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import {
  analyticsData,
  formatINR,
  initialCategories,
  initialCustomers,
  initialOrders,
  initialProducts,
  type AdminCategory,
  type AdminCustomer,
  type AdminOrder,
  type AdminProduct,
} from "@/lib/admin-data";

// ── Types ──────────────────────────────────────────────────────────────────

type Tab =
  | "overview"
  | "products"
  | "orders"
  | "categories"
  | "analytics"
  | "inventory"
  | "fulfillment"
  | "customers"
  | "content"
  | "payments";

const tabs: { id: Tab; label: string; icon: string }[] = [
  { id: "overview",     label: "Overview",         icon: "⊞" },
  { id: "products",     label: "Products",          icon: "◻" },
  { id: "orders",       label: "Orders",            icon: "≡" },
  { id: "categories",   label: "Categories",        icon: "◈" },
  { id: "analytics",    label: "Analytics",         icon: "↗" },
  { id: "inventory",    label: "Inventory",         icon: "▣" },
  { id: "fulfillment",  label: "Fulfillment",       icon: "⊳" },
  { id: "customers",    label: "Customers",         icon: "◎" },
  { id: "content",      label: "Website Content",   icon: "✦" },
  { id: "payments",     label: "Payments & Deploy", icon: "◈" },
];

const defaultProduct = {
  name: "",
  slug: "",
  category: "Desk",
  price: 0,
  inventory: 0,
  status: "Draft" as AdminProduct["status"],
  image: "/products/magnetic-cable-dock.png",
  supplier: "",
  margin: 40,
};

// ── Helper: badge colour ────────────────────────────────────────────────────

function statusBadgeClass(value: string): string {
  const v = value.toLowerCase();
  if (["active", "paid", "delivered", "visible"].some((k) => v.includes(k))) return "badge badge-green";
  if (["draft", "packed", "shipped", "pending", "new"].some((k) => v.includes(k))) return "badge badge-amber";
  if (["archived", "refunded", "returned", "hidden", "inactive"].some((k) => v.includes(k))) return "badge badge-red";
  return "badge badge-neutral";
}

// ── Root component ──────────────────────────────────────────────────────────

export function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [products, setProducts] = useState<AdminProduct[]>(initialProducts);
  const [orders, setOrders] = useState<AdminOrder[]>(initialOrders);
  const [categories, setCategories] = useState<AdminCategory[]>(initialCategories);
  const [customers] = useState<AdminCustomer[]>(initialCustomers);
  const [productDraft, setProductDraft] = useState(defaultProduct);
  const [categoryDraft, setCategoryDraft] = useState({ name: "", handle: "" });
  const [heroCopy, setHeroCopy] = useState("Everyday objects, redesigned for better living.");

  const lowStockCount = products.filter((p) => p.inventory < 50).length;

  const metrics = useMemo(() => {
    const revenue = orders
      .filter((o) => o.payment === "Paid")
      .reduce((sum, o) => sum + o.total, 0);
    const activeProducts = products.filter((p) => p.status === "Active").length;
    const openOrders = orders.filter((o) =>
      ["New", "Packed", "Shipped"].includes(o.fulfillment),
    ).length;
    return { revenue, activeProducts, openOrders, lowStock: lowStockCount };
  }, [orders, products, lowStockCount]);

  // ── Product actions ──────────────────────────────────────────────────────

  function addProduct() {
    if (!productDraft.name.trim() || !productDraft.slug.trim()) return;
    setProducts((cur) => [
      {
        ...productDraft,
        id: `PRD-${1001 + cur.length}`,
        price: Number(productDraft.price),
        inventory: Number(productDraft.inventory),
        margin: Number(productDraft.margin),
      },
      ...cur,
    ]);
    setProductDraft(defaultProduct);
  }

  function updateProduct(updated: AdminProduct) {
    setProducts((cur) => cur.map((p) => (p.id === updated.id ? updated : p)));
  }

  function deleteProduct(id: string) {
    setProducts((cur) => cur.filter((p) => p.id !== id));
  }

  function updateInventory(id: string, inventory: number) {
    setProducts((cur) => cur.map((p) => (p.id === id ? { ...p, inventory } : p)));
  }

  // ── Order actions ────────────────────────────────────────────────────────

  function updateOrderStatus(orderId: string, fulfillment: AdminOrder["fulfillment"]) {
    setOrders((cur) =>
      cur.map((o) => (o.id === orderId ? { ...o, fulfillment } : o)),
    );
  }

  function updateTracking(orderId: string, trackingNumber: string, carrier: string) {
    setOrders((cur) =>
      cur.map((o) => (o.id === orderId ? { ...o, trackingNumber, carrier } : o)),
    );
  }

  // ── Category actions ─────────────────────────────────────────────────────

  function addCategory() {
    if (!categoryDraft.name.trim() || !categoryDraft.handle.trim()) return;
    setCategories((cur) => [
      {
        id: `CAT-${String(cur.length + 1).padStart(2, "0")}`,
        name: categoryDraft.name,
        handle: categoryDraft.handle,
        products: 0,
        visibility: "Visible",
      },
      ...cur,
    ]);
    setCategoryDraft({ name: "", handle: "" });
  }

  function toggleCategoryVisibility(id: string) {
    setCategories((cur) =>
      cur.map((c) =>
        c.id === id
          ? { ...c, visibility: c.visibility === "Visible" ? "Hidden" : "Visible" }
          : c,
      ),
    );
  }

  // ── Render ───────────────────────────────────────────────────────────────

  return (
    <div className="admin-shell">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow" style={{ color: "rgba(255,255,255,0.35)" }}>
              Operations Console
            </p>
            <h1 className="mt-3 text-xl font-semibold tracking-tight text-white">
              Great Human<br />Inventions
            </h1>
          </div>
          <span
            className="grid place-items-center text-xs font-bold text-white shrink-0"
            style={{
              width: "2.4rem",
              height: "2.4rem",
              border: "1px solid rgba(255,255,255,0.15)",
              background: "rgba(255,255,255,0.06)",
            }}
          >
            GHI
          </span>
        </div>

        <nav className="admin-sidebar-nav">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              id={`nav-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className={`admin-nav-btn ${activeTab === tab.id ? "active" : ""}`}
            >
              <span style={{ fontFamily: "monospace", fontSize: "0.85rem", opacity: 0.7 }}>
                {tab.icon}
              </span>
              {tab.label}
              {tab.id === "inventory" && lowStockCount > 0 && (
                <span className="admin-nav-badge">{lowStockCount}</span>
              )}
            </button>
          ))}
        </nav>

        <div
          className="mt-auto pt-6 text-xs leading-6"
          style={{ color: "rgba(255,255,255,0.22)", borderTop: "1px solid rgba(255,255,255,0.07)", marginTop: "2rem" }}
        >
          Mock data · No auth · Deploy separately
        </div>
      </aside>

      {/* Main content */}
      <main style={{ padding: "2.5rem", minWidth: 0 }}>
        <PageHeader activeTab={activeTab} />

        {activeTab === "overview" && (
          <Overview metrics={metrics} orders={orders} products={products} />
        )}
        {activeTab === "products" && (
          <Products
            products={products}
            draft={productDraft}
            setDraft={setProductDraft}
            addProduct={addProduct}
            updateProduct={updateProduct}
            deleteProduct={deleteProduct}
            categories={categories}
          />
        )}
        {activeTab === "orders" && (
          <Orders orders={orders} updateOrderStatus={updateOrderStatus} />
        )}
        {activeTab === "categories" && (
          <Categories
            categories={categories}
            draft={categoryDraft}
            setDraft={setCategoryDraft}
            addCategory={addCategory}
            toggleVisibility={toggleCategoryVisibility}
          />
        )}
        {activeTab === "analytics" && (
          <Analytics orders={orders} products={products} />
        )}
        {activeTab === "inventory" && (
          <Inventory products={products} updateInventory={updateInventory} />
        )}
        {activeTab === "fulfillment" && (
          <Fulfillment orders={orders} updateTracking={updateTracking} />
        )}
        {activeTab === "customers" && (
          <Customers customers={customers} orders={orders} />
        )}
        {activeTab === "content" && (
          <Content heroCopy={heroCopy} setHeroCopy={setHeroCopy} />
        )}
        {activeTab === "payments" && <Payments />}
      </main>
    </div>
  );
}

// ── Page Header ─────────────────────────────────────────────────────────────

function PageHeader({ activeTab }: { activeTab: Tab }) {
  const labels: Record<Tab, string> = {
    overview: "Overview",
    products: "Products",
    orders: "Orders",
    categories: "Categories",
    analytics: "Analytics",
    inventory: "Inventory",
    fulfillment: "Fulfillment",
    customers: "Customers",
    content: "Website Content",
    payments: "Payments & Deploy",
  };

  return (
    <header
      className="mb-8 flex flex-col justify-between gap-5 pb-6 md:flex-row md:items-end"
      style={{ borderBottom: "1px solid var(--line)" }}
    >
      <div>
        <p className="eyebrow">Operations Console</p>
        <h2 className="mt-2 text-4xl font-semibold tracking-tight md:text-5xl">
          {labels[activeTab]}
        </h2>
      </div>
      <div className="flex flex-wrap gap-2 text-xs">
        <span className="badge badge-neutral">Mock data</span>
        <span className="badge badge-neutral">No customer access</span>
        <span className="badge badge-neutral">Deploy separately</span>
      </div>
    </header>
  );
}

// ── Overview ────────────────────────────────────────────────────────────────

function Overview({
  metrics,
  orders,
  products,
}: {
  metrics: { revenue: number; activeProducts: number; openOrders: number; lowStock: number };
  orders: AdminOrder[];
  products: AdminProduct[];
}) {
  return (
    <section className="grid gap-6">
      {/* Metric cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <MetricCard label="Paid Revenue" value={formatINR(metrics.revenue)} accent="green" trend="+18%" />
        <MetricCard label="Active Products" value={String(metrics.activeProducts)} accent="blue" />
        <MetricCard label="Open Orders" value={String(metrics.openOrders)} accent="amber" />
        <MetricCard label="Low Stock" value={String(metrics.lowStock)} accent="red" trend="Needs attention" />
      </div>

      {/* Recent orders + inventory spotlight */}
      <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="panel">
          <div className="panel-header">
            <h3 className="text-lg font-semibold">Recent Orders</h3>
            <span className="badge badge-neutral">{orders.length} total</span>
          </div>
          <div style={{ padding: "0 1.5rem 1.5rem", overflowX: "auto" }}>
            <CompactOrderTable orders={orders.slice(0, 5)} />
          </div>
        </div>
        <div className="panel">
          <div className="panel-header">
            <h3 className="text-lg font-semibold">Inventory Spotlight</h3>
          </div>
          <div style={{ padding: "1rem 1.5rem 1.5rem", display: "grid", gap: "0.75rem" }}>
            {products
              .slice()
              .sort((a, b) => a.inventory - b.inventory)
              .map((product) => (
                <div
                  key={product.id}
                  style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem" }}
                >
                  <div style={{ minWidth: 0 }}>
                    <p style={{ fontWeight: 500, fontSize: "0.85rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {product.name}
                    </p>
                    <div className="stock-bar-track" style={{ marginTop: "0.35rem", width: "120px" }}>
                      <div
                        className="stock-bar-fill"
                        style={{
                          width: `${Math.min(100, (product.inventory / 120) * 100)}%`,
                          background:
                            product.inventory < 20
                              ? "var(--red)"
                              : product.inventory < 50
                              ? "var(--amber)"
                              : "var(--green)",
                        }}
                      />
                    </div>
                  </div>
                  <span style={{ fontFamily: "monospace", fontSize: "0.8rem", flexShrink: 0 }}>
                    {product.inventory} units
                  </span>
                </div>
              ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function MetricCard({
  label,
  value,
  accent = "",
  trend,
}: {
  label: string;
  value: string;
  accent?: string;
  trend?: string;
}) {
  return (
    <div className={`metric-card ${accent}`}>
      <p className="eyebrow">{label}</p>
      <p style={{ marginTop: "0.85rem", fontSize: "2rem", fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1 }}>
        {value}
      </p>
      {trend && (
        <p style={{ marginTop: "0.5rem", fontSize: "0.75rem", color: "var(--muted)" }}>{trend}</p>
      )}
    </div>
  );
}

function CompactOrderTable({ orders }: { orders: AdminOrder[] }) {
  return (
    <table className="admin-table" style={{ marginTop: "0.75rem" }}>
      <thead>
        <tr>
          <th>Order</th>
          <th>Customer</th>
          <th>Total</th>
          <th>Payment</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        {orders.map((order) => (
          <tr key={order.id}>
            <td style={{ fontFamily: "monospace", fontSize: "0.78rem" }}>{order.id}</td>
            <td>{order.customer}</td>
            <td>{formatINR(order.total)}</td>
            <td><span className={statusBadgeClass(order.payment)}>{order.payment}</span></td>
            <td><span className={statusBadgeClass(order.fulfillment)}>{order.fulfillment}</span></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// ── Products ────────────────────────────────────────────────────────────────

function Products({
  products,
  draft,
  setDraft,
  addProduct,
  updateProduct,
  deleteProduct,
  categories,
}: {
  products: AdminProduct[];
  draft: typeof defaultProduct;
  setDraft: (d: typeof defaultProduct) => void;
  addProduct: () => void;
  updateProduct: (p: AdminProduct) => void;
  deleteProduct: (id: string) => void;
  categories: AdminCategory[];
}) {
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("All");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<AdminProduct | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const allCategories = ["All", ...Array.from(new Set(products.map((p) => p.category)))];

  const filtered = products.filter((p) => {
    const matchSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.id.toLowerCase().includes(search.toLowerCase());
    const matchCat = filterCategory === "All" || p.category === filterCategory;
    return matchSearch && matchCat;
  });

  function startEdit(product: AdminProduct) {
    setEditingId(product.id);
    setEditDraft({ ...product });
    setConfirmDelete(null);
  }

  function saveEdit() {
    if (editDraft) {
      updateProduct(editDraft);
    }
    setEditingId(null);
    setEditDraft(null);
  }

  return (
    <section className="grid gap-6 xl:grid-cols-[380px_1fr]">
      {/* Add product form */}
      <div className="panel h-fit" style={{ padding: "1.5rem" }}>
        <h3 style={{ fontSize: "1.1rem", fontWeight: 600 }}>Add Product</h3>
        <div style={{ marginTop: "1.25rem", display: "grid", gap: "0.75rem" }}>
          <input
            className="admin-input"
            placeholder="Product name"
            value={draft.name}
            onChange={(e) =>
              setDraft({ ...draft, name: e.target.value, slug: slugify(e.target.value) })
            }
          />
          <input
            className="admin-input"
            placeholder="Slug"
            value={draft.slug}
            onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
          />
          <select
            className="admin-select"
            value={draft.category}
            onChange={(e) => setDraft({ ...draft, category: e.target.value })}
          >
            {categories.map((c) => (
              <option key={c.id}>{c.name}</option>
            ))}
          </select>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
            <input
              className="admin-input"
              placeholder="Price (USD)"
              type="number"
              value={draft.price || ""}
              onChange={(e) => setDraft({ ...draft, price: Number(e.target.value) })}
            />
            <input
              className="admin-input"
              placeholder="Stock"
              type="number"
              value={draft.inventory || ""}
              onChange={(e) => setDraft({ ...draft, inventory: Number(e.target.value) })}
            />
          </div>
          <input
            className="admin-input"
            placeholder="Supplier"
            value={draft.supplier}
            onChange={(e) => setDraft({ ...draft, supplier: e.target.value })}
          />
          <select
            className="admin-select"
            value={draft.status}
            onChange={(e) => setDraft({ ...draft, status: e.target.value as AdminProduct["status"] })}
          >
            {["Draft", "Active", "Archived"].map((s) => <option key={s}>{s}</option>)}
          </select>
          <button type="button" onClick={addProduct} className="admin-button" style={{ width: "100%" }}>
            + Add Product
          </button>
        </div>
      </div>

      {/* Product catalog */}
      <div className="panel" style={{ overflow: "hidden" }}>
        {/* Toolbar */}
        <div
          className="panel-header"
          style={{ flexWrap: "wrap", gap: "0.75rem" }}
        >
          <h3 style={{ fontSize: "1.1rem", fontWeight: 600 }}>Product Catalog</h3>
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center" }}>
            <div className="admin-search">
              <svg className="admin-search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
              </svg>
              <input
                className="admin-input"
                style={{ paddingLeft: "2.25rem" }}
                placeholder="Search products…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              className="admin-select"
              style={{ width: "auto" }}
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
            >
              {allCategories.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
        </div>

        <div style={{ overflowX: "auto" }}>
          {filtered.length === 0 ? (
            <p style={{ padding: "2rem 1.5rem", color: "var(--muted)", fontSize: "0.9rem" }}>
              No products match your search.
            </p>
          ) : (
            filtered.map((product) => (
              <div key={product.id} style={{ borderBottom: "1px solid var(--line)" }}>
                {/* Product row */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "72px 1fr auto",
                    gap: "1rem",
                    padding: "1rem 1.5rem",
                    alignItems: "center",
                  }}
                >
                  <Image
                    src={product.image}
                    alt=""
                    width={120}
                    height={120}
                    style={{ width: "72px", height: "72px", objectFit: "cover", background: "#f5f5f5", filter: "grayscale(1)" }}
                  />
                  <div>
                    <p style={{ fontFamily: "monospace", fontSize: "0.65rem", color: "var(--muted)", letterSpacing: "0.1em" }}>
                      {product.id}
                    </p>
                    <p style={{ fontWeight: 600, marginTop: "0.2rem" }}>{product.name}</p>
                    <p style={{ fontSize: "0.8rem", color: "var(--muted)", marginTop: "0.2rem" }}>
                      {product.category} · {product.supplier}
                    </p>
                    <div style={{ display: "flex", gap: "0.5rem", alignItems: "center", marginTop: "0.5rem", flexWrap: "wrap" }}>
                      <span className={statusBadgeClass(product.status)}>{product.status}</span>
                      <span style={{ fontSize: "0.8rem" }}>{formatINR(product.price * 83)}</span>
                      <span style={{ fontSize: "0.8rem", color: "var(--muted)" }}>{product.inventory} units</span>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: "0.5rem" }}>
                    <button
                      type="button"
                      onClick={() => editingId === product.id ? (setEditingId(null), setEditDraft(null)) : startEdit(product)}
                      className="admin-button admin-button-ghost admin-button-sm"
                    >
                      {editingId === product.id ? "Cancel" : "Edit"}
                    </button>
                    {confirmDelete === product.id ? (
                      <button
                        type="button"
                        onClick={() => { deleteProduct(product.id); setConfirmDelete(null); }}
                        className="admin-button admin-button-danger admin-button-sm"
                      >
                        Confirm
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => { setConfirmDelete(product.id); setEditingId(null); }}
                        className="admin-button admin-button-ghost admin-button-sm"
                        style={{ color: "var(--red)", borderColor: "#fecaca" }}
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>

                {/* Inline edit panel */}
                {editingId === product.id && editDraft && (
                  <div
                    style={{
                      background: "var(--background)",
                      borderTop: "1px solid var(--line)",
                      padding: "1.25rem 1.5rem",
                      display: "grid",
                      gap: "0.75rem",
                    }}
                  >
                    <p className="eyebrow">Edit Product</p>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: "0.75rem", marginTop: "0.5rem" }}>
                      <div>
                        <label style={{ fontSize: "0.75rem", fontWeight: 600, display: "block", marginBottom: "0.35rem" }}>Name</label>
                        <input
                          className="admin-input"
                          value={editDraft.name}
                          onChange={(e) => setEditDraft({ ...editDraft, name: e.target.value })}
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: "0.75rem", fontWeight: 600, display: "block", marginBottom: "0.35rem" }}>Price (USD)</label>
                        <input
                          className="admin-input"
                          type="number"
                          value={editDraft.price}
                          onChange={(e) => setEditDraft({ ...editDraft, price: Number(e.target.value) })}
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: "0.75rem", fontWeight: 600, display: "block", marginBottom: "0.35rem" }}>Stock (units)</label>
                        <input
                          className="admin-input"
                          type="number"
                          value={editDraft.inventory}
                          onChange={(e) => setEditDraft({ ...editDraft, inventory: Number(e.target.value) })}
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: "0.75rem", fontWeight: 600, display: "block", marginBottom: "0.35rem" }}>Status</label>
                        <select
                          className="admin-select"
                          value={editDraft.status}
                          onChange={(e) => setEditDraft({ ...editDraft, status: e.target.value as AdminProduct["status"] })}
                        >
                          {["Active", "Draft", "Archived"].map((s) => <option key={s}>{s}</option>)}
                        </select>
                      </div>
                      <div>
                        <label style={{ fontSize: "0.75rem", fontWeight: 600, display: "block", marginBottom: "0.35rem" }}>Supplier</label>
                        <input
                          className="admin-input"
                          value={editDraft.supplier}
                          onChange={(e) => setEditDraft({ ...editDraft, supplier: e.target.value })}
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={saveEdit}
                      className="admin-button"
                      style={{ width: "fit-content" }}
                    >
                      Save Changes
                    </button>
                  </div>
                )}

                {/* Confirm delete */}
                {confirmDelete === product.id && (
                  <div
                    style={{
                      background: "#fef2f2",
                      borderTop: "1px solid #fecaca",
                      padding: "0.85rem 1.5rem",
                      display: "flex",
                      alignItems: "center",
                      gap: "1rem",
                      fontSize: "0.85rem",
                    }}
                  >
                    <span style={{ color: "var(--red)", fontWeight: 500 }}>
                      Remove &ldquo;{product.name}&rdquo; from catalog?
                    </span>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(null)}
                      className="admin-button admin-button-ghost admin-button-sm"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}

// ── Orders ──────────────────────────────────────────────────────────────────

function Orders({
  orders,
  updateOrderStatus,
}: {
  orders: AdminOrder[];
  updateOrderStatus: (id: string, f: AdminOrder["fulfillment"]) => void;
}) {
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");

  const statuses = ["All", "New", "Packed", "Shipped", "Delivered", "Returned"];

  const filtered = orders.filter((o) => {
    const matchSearch =
      o.id.toLowerCase().includes(search.toLowerCase()) ||
      o.customer.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "All" || o.fulfillment === filterStatus;
    return matchSearch && matchStatus;
  });

  return (
    <section className="panel" style={{ overflow: "hidden" }}>
      <div className="panel-header" style={{ flexWrap: "wrap", gap: "0.75rem" }}>
        <h3 style={{ fontSize: "1.1rem", fontWeight: 600 }}>Order Tracking</h3>
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center" }}>
          <div className="admin-search">
            <svg className="admin-search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
            <input
              className="admin-input"
              style={{ paddingLeft: "2.25rem" }}
              placeholder="Search orders…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
            {statuses.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setFilterStatus(s)}
                style={{
                  border: `1px solid ${filterStatus === s ? "#111" : "var(--line)"}`,
                  background: filterStatus === s ? "#111" : "#fff",
                  color: filterStatus === s ? "#fff" : "#333",
                  padding: "0.35rem 0.75rem",
                  fontSize: "0.75rem",
                  cursor: "pointer",
                  borderRadius: "2px",
                  fontWeight: filterStatus === s ? 600 : 400,
                  transition: "all 120ms ease",
                }}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div style={{ padding: "0 1.5rem 1.5rem", overflowX: "auto" }}>
        <table className="admin-table" style={{ marginTop: "0.75rem" }}>
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Total</th>
              <th>Gateway</th>
              <th>Payment</th>
              <th>Fulfillment</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((order) => (
              <tr key={order.id}>
                <td style={{ fontFamily: "monospace", fontSize: "0.78rem" }}>{order.id}</td>
                <td>{order.customer}</td>
                <td style={{ fontWeight: 500 }}>{formatINR(order.total)}</td>
                <td><span className="badge badge-neutral">{order.gateway}</span></td>
                <td><span className={statusBadgeClass(order.payment)}>{order.payment}</span></td>
                <td>
                  <select
                    className="admin-select"
                    style={{ width: "auto", minWidth: "130px", padding: "0.4rem 2rem 0.4rem 0.6rem", fontSize: "0.8rem" }}
                    value={order.fulfillment}
                    onChange={(e) =>
                      updateOrderStatus(order.id, e.target.value as AdminOrder["fulfillment"])
                    }
                  >
                    {["New", "Packed", "Shipped", "Delivered", "Returned"].map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </td>
                <td style={{ color: "var(--muted)", fontSize: "0.82rem" }}>{order.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <p style={{ paddingTop: "1.5rem", color: "var(--muted)", fontSize: "0.9rem" }}>
            No orders match your search.
          </p>
        )}
      </div>
    </section>
  );
}

// ── Categories ──────────────────────────────────────────────────────────────

function Categories({
  categories,
  draft,
  setDraft,
  addCategory,
  toggleVisibility,
}: {
  categories: AdminCategory[];
  draft: { name: string; handle: string };
  setDraft: (d: { name: string; handle: string }) => void;
  addCategory: () => void;
  toggleVisibility: (id: string) => void;
}) {
  return (
    <section style={{ display: "grid", gap: "1.5rem", gridTemplateColumns: "1fr" }}>
      {/* Create form */}
      <div className="panel h-fit" style={{ padding: "1.5rem", maxWidth: "420px" }}>
        <h3 style={{ fontSize: "1.1rem", fontWeight: 600 }}>Create Category</h3>
        <div style={{ marginTop: "1.25rem", display: "grid", gap: "0.75rem" }}>
          <input
            className="admin-input"
            placeholder="Category name"
            value={draft.name}
            onChange={(e) =>
              setDraft({ name: e.target.value, handle: slugify(e.target.value) })
            }
          />
          <input
            className="admin-input"
            placeholder="Handle (URL slug)"
            value={draft.handle}
            onChange={(e) => setDraft({ ...draft, handle: e.target.value })}
          />
          <button type="button" onClick={addCategory} className="admin-button" style={{ width: "100%" }}>
            + Create Category
          </button>
        </div>
      </div>

      {/* Category cards */}
      <div style={{ display: "grid", gap: "1rem", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))" }}>
        {categories.map((category) => (
          <div key={category.id} className="panel" style={{ padding: "1.5rem" }}>
            <p className="eyebrow">{category.id}</p>
            <h3 style={{ marginTop: "0.75rem", fontSize: "1.5rem", fontWeight: 700 }}>
              {category.name}
            </h3>
            <p style={{ marginTop: "0.5rem", fontSize: "0.82rem", color: "var(--muted)" }}>
              /{category.handle}
            </p>
            <div
              style={{
                marginTop: "1.25rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                borderTop: "1px solid var(--line)",
                paddingTop: "1rem",
                gap: "0.75rem",
              }}
            >
              <span style={{ fontSize: "0.82rem", color: "var(--muted)" }}>
                {category.products} product{category.products !== 1 ? "s" : ""}
              </span>
              {/* Visibility toggle */}
              <label
                className="admin-toggle"
                title={`Toggle visibility (currently ${category.visibility})`}
              >
                <input
                  type="checkbox"
                  checked={category.visibility === "Visible"}
                  onChange={() => toggleVisibility(category.id)}
                />
                <span className="admin-toggle-track">
                  <span className="admin-toggle-thumb" />
                </span>
                <span style={{ fontSize: "0.75rem", color: category.visibility === "Visible" ? "var(--green)" : "var(--muted)" }}>
                  {category.visibility}
                </span>
              </label>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

// ── Analytics ────────────────────────────────────────────────────────────────

function Analytics({ orders, products }: { orders: AdminOrder[]; products: AdminProduct[] }) {
  const maxRevenue = Math.max(...analyticsData.map((d) => d.revenue));
  const totalRevenue = analyticsData.reduce((s, d) => s + d.revenue, 0);

  const gatewayTotals = orders.reduce(
    (acc, o) => {
      if (o.payment === "Paid") {
        acc[o.gateway] = (acc[o.gateway] || 0) + o.total;
      }
      return acc;
    },
    {} as Record<string, number>,
  );
  const gatewayMax = Math.max(...Object.values(gatewayTotals));

  const fulfillmentCounts = orders.reduce(
    (acc, o) => { acc[o.fulfillment] = (acc[o.fulfillment] || 0) + 1; return acc; },
    {} as Record<string, number>,
  );

  const productRevenue = products
    .map((p) => ({
      name: p.name,
      revenue: orders
        .filter((o) => o.payment === "Paid")
        .reduce((s, o) => s + (o.items > 1 ? p.price * 83 * 2 : p.price * 83), 0),
    }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 4);
  const maxProductRev = Math.max(...productRevenue.map((p) => p.revenue));

  return (
    <section style={{ display: "grid", gap: "1.5rem" }}>
      {/* Revenue chart */}
      <div className="panel" style={{ padding: "1.5rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem", flexWrap: "wrap" }}>
          <div>
            <p className="eyebrow">Revenue · Last 6 Months</p>
            <p style={{ marginTop: "0.5rem", fontSize: "2rem", fontWeight: 700, letterSpacing: "-0.02em" }}>
              {formatINR(totalRevenue)}
            </p>
          </div>
          <span className="badge badge-green">+18% vs prior period</span>
        </div>
        <svg
          viewBox="0 0 600 200"
          style={{ width: "100%", height: "auto", marginTop: "1.5rem", overflow: "visible" }}
          aria-label="Revenue bar chart"
        >
          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((frac, i) => (
            <g key={i}>
              <line
                x1="0" y1={200 - frac * 180}
                x2="600" y2={200 - frac * 180}
                stroke="var(--line)" strokeWidth="1"
              />
              <text
                x="0" y={200 - frac * 180 - 4}
                style={{ fontSize: "10px", fill: "var(--muted)", fontFamily: "monospace" }}
              >
                {formatINR(maxRevenue * frac)}
              </text>
            </g>
          ))}

          {/* Bars */}
          {analyticsData.map((d, i) => {
            const barW = 54;
            const gap = (600 - analyticsData.length * barW) / (analyticsData.length + 1);
            const x = gap + i * (barW + gap);
            const barH = (d.revenue / maxRevenue) * 175;
            const y = 200 - barH;
            return (
              <g key={d.month} className="chart-bar">
                <rect
                  x={x} y={y}
                  width={barW} height={barH}
                  fill="#111111"
                  rx="1"
                />
                <text
                  x={x + barW / 2} y={215}
                  textAnchor="middle"
                  style={{ fontSize: "11px", fill: "var(--muted)", fontFamily: "monospace" }}
                >
                  {d.month}
                </text>
                <text
                  x={x + barW / 2} y={y - 5}
                  textAnchor="middle"
                  style={{ fontSize: "9px", fill: "var(--muted)", fontFamily: "monospace" }}
                >
                  {d.orders}ord
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div style={{ display: "grid", gap: "1.5rem", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))" }}>
        {/* Top products */}
        <div className="panel" style={{ padding: "1.5rem" }}>
          <p className="eyebrow">Top Products by Revenue</p>
          <div style={{ marginTop: "1.25rem", display: "grid", gap: "0.85rem" }}>
            {productRevenue.map((p) => (
              <div key={p.name}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.35rem", fontSize: "0.83rem" }}>
                  <span style={{ fontWeight: 500 }}>{p.name}</span>
                  <span style={{ color: "var(--muted)" }}>{formatINR(p.revenue)}</span>
                </div>
                <div className="stock-bar-track">
                  <div
                    className="stock-bar-fill"
                    style={{ width: `${(p.revenue / maxProductRev) * 100}%`, background: "var(--accent)" }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Payment gateway split */}
        <div className="panel" style={{ padding: "1.5rem" }}>
          <p className="eyebrow">Payment Gateway Split</p>
          <div style={{ marginTop: "1.25rem", display: "grid", gap: "0.85rem" }}>
            {Object.entries(gatewayTotals).map(([gateway, total]) => (
              <div key={gateway}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.35rem", fontSize: "0.83rem" }}>
                  <span style={{ fontWeight: 500 }}>{gateway}</span>
                  <span style={{ color: "var(--muted)" }}>{formatINR(total)}</span>
                </div>
                <div className="stock-bar-track">
                  <div
                    className="stock-bar-fill"
                    style={{
                      width: `${(total / gatewayMax) * 100}%`,
                      background: gateway === "Razorpay" ? "#2563eb" : gateway === "PhonePe" ? "#7c3aed" : "var(--muted)",
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Order status dist */}
        <div className="panel" style={{ padding: "1.5rem" }}>
          <p className="eyebrow">Order Status Distribution</p>
          <div style={{ marginTop: "1.25rem", display: "flex", flexWrap: "wrap", gap: "0.6rem" }}>
            {Object.entries(fulfillmentCounts).map(([status, count]) => (
              <div key={status} style={{ textAlign: "center" }}>
                <span className={statusBadgeClass(status)}>{status}</span>
                <p style={{ marginTop: "0.35rem", fontWeight: 700, fontSize: "1.3rem" }}>{count}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ── Inventory ────────────────────────────────────────────────────────────────

function Inventory({
  products,
  updateInventory,
}: {
  products: AdminProduct[];
  updateInventory: (id: string, qty: number) => void;
}) {
  const [localStock, setLocalStock] = useState<Record<string, string>>(
    () => Object.fromEntries(products.map((p) => [p.id, String(p.inventory)])),
  );
  const [bulkMin, setBulkMin] = useState("100");

  function commitUpdate(id: string) {
    const qty = parseInt(localStock[id] ?? "0", 10);
    if (!isNaN(qty) && qty >= 0) updateInventory(id, qty);
  }

  function bulkRestock() {
    const min = parseInt(bulkMin, 10);
    if (isNaN(min)) return;
    products.forEach((p) => {
      if (p.inventory < min) {
        updateInventory(p.id, min);
        setLocalStock((cur) => ({ ...cur, [p.id]: String(min) }));
      }
    });
  }

  const sorted = [...products].sort((a, b) => a.inventory - b.inventory);

  return (
    <section style={{ display: "grid", gap: "1.5rem" }}>
      {/* Bulk restock */}
      <div className="panel" style={{ padding: "1.25rem 1.5rem", display: "flex", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}>
        <p style={{ fontWeight: 600 }}>Bulk Restock</p>
        <p style={{ fontSize: "0.84rem", color: "var(--muted)" }}>
          Set all products below minimum to:
        </p>
        <input
          className="admin-input"
          type="number"
          value={bulkMin}
          onChange={(e) => setBulkMin(e.target.value)}
          style={{ width: "100px" }}
        />
        <span style={{ fontSize: "0.84rem", color: "var(--muted)" }}>units</span>
        <button type="button" onClick={bulkRestock} className="admin-button" style={{ marginLeft: "auto" }}>
          Apply Restock
        </button>
      </div>

      {/* Legend */}
      <div style={{ display: "flex", gap: "1rem", fontSize: "0.78rem", flexWrap: "wrap" }}>
        <span style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
          <span style={{ width: "10px", height: "10px", background: "var(--red)", display: "inline-block", borderRadius: "50%" }} />
          Critical (&lt; 20 units)
        </span>
        <span style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
          <span style={{ width: "10px", height: "10px", background: "var(--amber)", display: "inline-block", borderRadius: "50%" }} />
          Low (&lt; 50 units)
        </span>
        <span style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
          <span style={{ width: "10px", height: "10px", background: "var(--green)", display: "inline-block", borderRadius: "50%" }} />
          Healthy (50+ units)
        </span>
      </div>

      {/* Inventory table */}
      <div className="panel" style={{ overflow: "hidden" }}>
        <div style={{ overflowX: "auto", padding: "0 1.5rem 1.5rem" }}>
          <table className="admin-table" style={{ marginTop: "0.75rem" }}>
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Status</th>
                <th>Stock Level</th>
                <th>Units</th>
                <th>Update</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((product) => {
                const isLow = product.inventory < 20;
                const isAmbiguous = !isLow && product.inventory < 50;
                const barColor = isLow ? "var(--red)" : isAmbiguous ? "var(--amber)" : "var(--green)";
                return (
                  <tr
                    key={product.id}
                    style={{ background: isLow ? "#fff8f8" : isAmbiguous ? "#fffdf0" : "transparent" }}
                  >
                    <td>
                      <div>
                        <p style={{ fontWeight: 500 }}>{product.name}</p>
                        <p style={{ fontSize: "0.75rem", color: "var(--muted)", fontFamily: "monospace" }}>{product.id}</p>
                      </div>
                    </td>
                    <td style={{ color: "var(--muted)", fontSize: "0.83rem" }}>{product.category}</td>
                    <td><span className={statusBadgeClass(product.status)}>{product.status}</span></td>
                    <td style={{ width: "160px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                        <div className="stock-bar-track" style={{ flex: 1 }}>
                          <div
                            className="stock-bar-fill"
                            style={{
                              width: `${Math.min(100, (product.inventory / 120) * 100)}%`,
                              background: barColor,
                            }}
                          />
                        </div>
                        {(isLow || isAmbiguous) && (
                          <span className={`badge ${isLow ? "badge-red" : "badge-amber"}`}>
                            {isLow ? "Critical" : "Low"}
                          </span>
                        )}
                      </div>
                    </td>
                    <td style={{ fontFamily: "monospace", fontSize: "0.85rem", fontWeight: 600 }}>
                      {product.inventory}
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "0.4rem", alignItems: "center" }}>
                        <input
                          className="admin-input"
                          type="number"
                          value={localStock[product.id] ?? product.inventory}
                          onChange={(e) =>
                            setLocalStock((cur) => ({ ...cur, [product.id]: e.target.value }))
                          }
                          style={{ width: "80px", padding: "0.4rem 0.6rem", fontSize: "0.82rem" }}
                        />
                        <button
                          type="button"
                          onClick={() => commitUpdate(product.id)}
                          className="admin-button admin-button-sm"
                        >
                          Set
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

// ── Fulfillment ──────────────────────────────────────────────────────────────

function Fulfillment({
  orders,
  updateTracking,
}: {
  orders: AdminOrder[];
  updateTracking: (id: string, trackingNumber: string, carrier: string) => void;
}) {
  const carriers = ["Delhivery", "Shiprocket", "DTDC", "BlueDart", "Speed Post", "Ecom Express"];
  const [localTracking, setLocalTracking] = useState<Record<string, { trackingNumber: string; carrier: string }>>(
    () =>
      Object.fromEntries(
        orders.map((o) => [
          o.id,
          { trackingNumber: o.trackingNumber ?? "", carrier: o.carrier ?? "Delhivery" },
        ]),
      ),
  );
  const [copied, setCopied] = useState<string | null>(null);

  function handleCopy(trackingNumber: string) {
    navigator.clipboard.writeText(trackingNumber).catch(() => {});
    setCopied(trackingNumber);
    setTimeout(() => setCopied(null), 1500);
  }

  const shippable = orders.filter((o) =>
    ["New", "Packed", "Shipped", "Delivered"].includes(o.fulfillment),
  );

  return (
    <section style={{ display: "grid", gap: "1.5rem" }}>
      <div className="panel" style={{ overflow: "hidden" }}>
        <div className="panel-header">
          <h3 style={{ fontSize: "1.1rem", fontWeight: 600 }}>Tracking Management</h3>
          <span className="badge badge-neutral">{shippable.length} active shipments</span>
        </div>
        <div style={{ overflowX: "auto", padding: "0 1.5rem 1.5rem" }}>
          <table className="admin-table" style={{ marginTop: "0.75rem" }}>
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Status</th>
                <th>Carrier</th>
                <th>Tracking Number</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {shippable.map((order) => {
                const local = localTracking[order.id] ?? { trackingNumber: "", carrier: "Delhivery" };
                return (
                  <tr key={order.id}>
                    <td style={{ fontFamily: "monospace", fontSize: "0.78rem" }}>{order.id}</td>
                    <td>{order.customer}</td>
                    <td><span className={statusBadgeClass(order.fulfillment)}>{order.fulfillment}</span></td>
                    <td>
                      <select
                        className="admin-select"
                        style={{ width: "auto", minWidth: "120px", padding: "0.4rem 2rem 0.4rem 0.6rem", fontSize: "0.8rem" }}
                        value={local.carrier}
                        onChange={(e) =>
                          setLocalTracking((cur) => ({
                            ...cur,
                            [order.id]: { ...local, carrier: e.target.value },
                          }))
                        }
                      >
                        {carriers.map((c) => <option key={c}>{c}</option>)}
                      </select>
                    </td>
                    <td>
                      <input
                        className="admin-input"
                        placeholder="Enter tracking #"
                        value={local.trackingNumber}
                        onChange={(e) =>
                          setLocalTracking((cur) => ({
                            ...cur,
                            [order.id]: { ...local, trackingNumber: e.target.value },
                          }))
                        }
                        style={{ width: "180px", padding: "0.4rem 0.6rem", fontSize: "0.82rem" }}
                      />
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "0.4rem" }}>
                        <button
                          type="button"
                          onClick={() =>
                            updateTracking(order.id, local.trackingNumber, local.carrier)
                          }
                          className="admin-button admin-button-sm"
                        >
                          Save
                        </button>
                        {local.trackingNumber && (
                          <button
                            type="button"
                            onClick={() => handleCopy(local.trackingNumber)}
                            className="admin-button admin-button-ghost admin-button-sm"
                          >
                            {copied === local.trackingNumber ? "✓ Copied" : "Copy"}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Refunded / returned */}
      <div className="panel" style={{ padding: "1.5rem" }}>
        <p className="eyebrow">Returned / Refunded</p>
        <div style={{ marginTop: "1rem", display: "grid", gap: "0.6rem" }}>
          {orders
            .filter((o) => ["Returned"].includes(o.fulfillment) || o.payment === "Refunded")
            .map((o) => (
              <div
                key={o.id}
                style={{
                  display: "flex",
                  gap: "1rem",
                  alignItems: "center",
                  padding: "0.75rem",
                  background: "#fef2f2",
                  border: "1px solid #fecaca",
                  fontSize: "0.83rem",
                  flexWrap: "wrap",
                }}
              >
                <span style={{ fontFamily: "monospace" }}>{o.id}</span>
                <span>{o.customer}</span>
                <span className="badge badge-red">{o.payment}</span>
                <span style={{ marginLeft: "auto", color: "var(--muted)" }}>{o.date}</span>
              </div>
            ))}
        </div>
      </div>
    </section>
  );
}

// ── Customers ────────────────────────────────────────────────────────────────

function Customers({
  customers,
  orders,
}: {
  customers: AdminCustomer[];
  orders: AdminOrder[];
}) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const filtered = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase()) ||
      c.city.toLowerCase().includes(search.toLowerCase()),
  );

  function getCustomerOrders(customerId: string) {
    return orders.filter((o) => o.customerId === customerId);
  }

  return (
    <section className="panel" style={{ overflow: "hidden" }}>
      <div className="panel-header" style={{ flexWrap: "wrap", gap: "0.75rem" }}>
        <h3 style={{ fontSize: "1.1rem", fontWeight: 600 }}>Customer Directory</h3>
        <div className="admin-search">
          <svg className="admin-search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
          <input
            className="admin-input"
            style={{ paddingLeft: "2.25rem" }}
            placeholder="Search customers…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div>
        {filtered.map((customer) => {
          const customerOrders = getCustomerOrders(customer.id);
          const isExpanded = expandedId === customer.id;

          return (
            <div key={customer.id} style={{ borderBottom: "1px solid var(--line)" }}>
              {/* Customer row */}
              <button
                type="button"
                onClick={() => setExpandedId(isExpanded ? null : customer.id)}
                style={{
                  width: "100%",
                  display: "grid",
                  gridTemplateColumns: "1fr auto",
                  gap: "1rem",
                  padding: "1rem 1.5rem",
                  textAlign: "left",
                  background: isExpanded ? "var(--background)" : "transparent",
                  cursor: "pointer",
                  border: "none",
                  alignItems: "center",
                  transition: "background 120ms ease",
                }}
              >
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: "0.5rem", alignItems: "center" }}>
                  <div>
                    <p style={{ fontWeight: 600, fontSize: "0.9rem" }}>{customer.name}</p>
                    <p style={{ fontSize: "0.76rem", color: "var(--muted)", marginTop: "0.15rem" }}>{customer.email}</p>
                  </div>
                  <p style={{ fontSize: "0.82rem", color: "var(--muted)" }}>{customer.city}</p>
                  <div>
                    <p style={{ fontSize: "0.82rem", fontWeight: 500 }}>{formatINR(customer.totalSpend)}</p>
                    <p style={{ fontSize: "0.75rem", color: "var(--muted)" }}>{customer.totalOrders} order{customer.totalOrders !== 1 ? "s" : ""}</p>
                  </div>
                  <span className={statusBadgeClass(customer.status)}>{customer.status}</span>
                </div>
                <span style={{ fontSize: "1rem", color: "var(--muted)", transform: isExpanded ? "rotate(180deg)" : "none", transition: "transform 200ms ease" }}>
                  ▾
                </span>
              </button>

              {/* Expanded order history */}
              {isExpanded && (
                <div
                  style={{
                    background: "var(--background)",
                    borderTop: "1px solid var(--line)",
                    padding: "1.25rem 1.5rem",
                  }}
                >
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "0.75rem", marginBottom: "1.25rem" }}>
                    <div>
                      <p className="eyebrow">Phone</p>
                      <p style={{ marginTop: "0.35rem", fontSize: "0.85rem" }}>{customer.phone}</p>
                    </div>
                    <div>
                      <p className="eyebrow">Member Since</p>
                      <p style={{ marginTop: "0.35rem", fontSize: "0.85rem" }}>{customer.joinDate}</p>
                    </div>
                    <div>
                      <p className="eyebrow">Lifetime Value</p>
                      <p style={{ marginTop: "0.35rem", fontSize: "0.85rem", fontWeight: 600 }}>{formatINR(customer.totalSpend)}</p>
                    </div>
                  </div>

                  <p className="eyebrow" style={{ marginBottom: "0.75rem" }}>Order History</p>
                  {customerOrders.length === 0 ? (
                    <p style={{ fontSize: "0.84rem", color: "var(--muted)" }}>No orders found.</p>
                  ) : (
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Order ID</th>
                          <th>Total</th>
                          <th>Payment</th>
                          <th>Fulfillment</th>
                          <th>Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {customerOrders.map((o) => (
                          <tr key={o.id}>
                            <td style={{ fontFamily: "monospace", fontSize: "0.78rem" }}>{o.id}</td>
                            <td style={{ fontWeight: 500 }}>{formatINR(o.total)}</td>
                            <td><span className={statusBadgeClass(o.payment)}>{o.payment}</span></td>
                            <td><span className={statusBadgeClass(o.fulfillment)}>{o.fulfillment}</span></td>
                            <td style={{ color: "var(--muted)", fontSize: "0.82rem" }}>{o.date}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

// ── Website Content ──────────────────────────────────────────────────────────

function Content({
  heroCopy,
  setHeroCopy,
}: {
  heroCopy: string;
  setHeroCopy: (v: string) => void;
}) {
  return (
    <section style={{ display: "grid", gap: "1.5rem", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))" }}>
      <div className="panel" style={{ padding: "1.5rem" }}>
        <h3 style={{ fontSize: "1.1rem", fontWeight: 600 }}>Homepage Controls</h3>
        <div style={{ marginTop: "1.25rem", display: "grid", gap: "1rem" }}>
          <label style={{ display: "grid", gap: "0.4rem", fontSize: "0.84rem", fontWeight: 600 }}>
            Hero Tagline
            <textarea
              className="admin-textarea"
              style={{ minHeight: "6rem", resize: "vertical" }}
              value={heroCopy}
              onChange={(e) => setHeroCopy(e.target.value)}
            />
          </label>
          <label style={{ display: "grid", gap: "0.4rem", fontSize: "0.84rem", fontWeight: 600 }}>
            Primary CTA
            <input className="admin-input" defaultValue="Discover Useful Inventions" />
          </label>
          <label style={{ display: "grid", gap: "0.4rem", fontSize: "0.84rem", fontWeight: 600 }}>
            Quality Promise
            <input
              className="admin-input"
              defaultValue="Selected with restraint, tested for usefulness, presented without noise."
            />
          </label>
          <button type="button" className="admin-button" style={{ width: "100%" }}>
            Save Content Draft
          </button>
        </div>
      </div>
      <div className="panel" style={{ overflow: "hidden", background: "#0d0d0d", color: "#fff" }}>
        <Image
          src="/lifestyle/hero-products.png"
          alt=""
          width={900}
          height={520}
          style={{ width: "100%", height: "200px", objectFit: "cover", filter: "grayscale(1)" }}
        />
        <div style={{ padding: "1.5rem" }}>
          <p className="eyebrow" style={{ color: "rgba(255,255,255,0.35)" }}>Live preview copy</p>
          <h3 style={{ marginTop: "0.75rem", fontSize: "1.75rem", fontWeight: 700 }}>
            Great Human Inventions
          </h3>
          <p style={{ marginTop: "0.75rem", color: "rgba(255,255,255,0.6)", fontSize: "0.9rem", lineHeight: 1.7 }}>
            {heroCopy}
          </p>
        </div>
      </div>
    </section>
  );
}

// ── Payments ─────────────────────────────────────────────────────────────────

function Payments() {
  return (
    <section style={{ display: "grid", gap: "1.5rem", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))" }}>
      <div className="panel" style={{ padding: "1.5rem" }}>
        <p className="eyebrow">Indian Payment Gateways</p>
        <h3 style={{ marginTop: "0.75rem", fontSize: "1.25rem", fontWeight: 700 }}>Razorpay Readiness</h3>
        <div style={{ marginTop: "1.25rem", display: "grid", gap: "0.75rem" }}>
          {[
            "Server-side order creation via RAZORPAY_KEY_ID + RAZORPAY_KEY_SECRET",
            "Client Checkout SDK opens with returned order ID",
            "Backend verifies payment signature before marking paid",
            "Webhooks confirm captured, failed, refunded, disputed lifecycle",
          ].map((item) => (
            <div key={item} style={{ display: "flex", gap: "0.6rem", fontSize: "0.83rem", color: "#444", lineHeight: 1.6 }}>
              <span style={{ color: "var(--green)", flexShrink: 0, marginTop: "0.1rem" }}>✓</span>
              {item}
            </div>
          ))}
        </div>
      </div>
      <div className="panel" style={{ padding: "1.5rem" }}>
        <p className="eyebrow">Indian Payment Gateways</p>
        <h3 style={{ marginTop: "0.75rem", fontSize: "1.25rem", fontWeight: 700 }}>PhonePe Readiness</h3>
        <div style={{ marginTop: "1.25rem", display: "grid", gap: "0.75rem" }}>
          {[
            "Backend initiates payment with PHONEPE_MERCHANT_ID + PHONEPE_SALT_KEY",
            "Customer completes hosted / redirect checkout flow",
            "PhonePe redirects and sends backend status updates",
            "Backend verifies transaction before confirming order as paid",
          ].map((item) => (
            <div key={item} style={{ display: "flex", gap: "0.6rem", fontSize: "0.83rem", color: "#444", lineHeight: 1.6 }}>
              <span style={{ color: "var(--blue)", flexShrink: 0, marginTop: "0.1rem" }}>✓</span>
              {item}
            </div>
          ))}
        </div>
      </div>
      <div className="panel" style={{ padding: "1.5rem", gridColumn: "1 / -1" }}>
        <p className="eyebrow">Deployment Model</p>
        <h3 style={{ marginTop: "0.75rem", fontSize: "1.25rem", fontWeight: 700 }}>Two-App Architecture</h3>
        <div style={{ marginTop: "1.25rem", display: "grid", gap: "0.75rem", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))" }}>
          {[
            "Storefront deploys from repository root on greathumaninventions.com",
            "Admin deploys from /admin-panel with its own domain or protected subdomain",
            "Both apps share one database, payment API, and storage layer",
          ].map((item) => (
            <div key={item} style={{ border: "1px solid var(--line)", padding: "1rem", fontSize: "0.83rem", color: "#444", lineHeight: 1.7 }}>
              {item}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Utilities ─────────────────────────────────────────────────────────────────

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

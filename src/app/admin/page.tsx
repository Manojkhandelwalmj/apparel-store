"use client";

import { useState, useMemo, FormEvent } from "react";
import { Lock, RefreshCw, Package, Layers, CheckCircle2 } from "lucide-react";
import { formatPaise } from "@/config/store";

interface OrderItem {
  variant_id: string;
  sku: string;
  product_name: string;
  color_name: string;
  size: string;
  unit_price_paise: number;
  quantity: number;
}

interface AdminOrder {
  id: string;
  order_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    pincode: string;
  };
  items: OrderItem[];
  payment_method: string;
  payment_status: string;
  order_status: string;
  total_paise: number;
  tracking_courier: string | null;
  tracking_number: string | null;
  created_at: string;
}

const ORDER_STATUSES = [
  "placed",
  "confirmed",
  "in_production",
  "shipped",
  "delivered",
  "cancelled",
];

export default function AdminDashboardPage() {
  const [password, setPassword] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);

  async function fetchOrders(pwd: string) {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/admin/orders", {
        headers: { "x-admin-password": pwd },
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Invalid admin password.");
        setAuthenticated(false);
        return;
      }
      setOrders(data.orders || []);
      setAuthenticated(true);
    } catch {
      setErrorMsg("Network error while loading orders.");
    } finally {
      setLoading(false);
    }
  }

  function handleLogin(e: FormEvent) {
    e.preventDefault();
    fetchOrders(password);
  }

  async function updateOrder(
    id: string,
    updates: Partial<
      Pick<
        AdminOrder,
        "order_status" | "payment_status" | "tracking_courier" | "tracking_number"
      >
    >
  ) {
    setSavingId(id);
    setSavedId(null);
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": password,
        },
        body: JSON.stringify({ id, ...updates }),
      });
      const data = await res.json();
      if (res.ok && data.order) {
        setOrders((prev) =>
          prev.map((o) => (o.id === id ? data.order : o))
        );
        setSavedId(id);
        setTimeout(() => setSavedId(null), 1500);
      }
    } finally {
      setSavingId(null);
    }
  }

  // Pre-Book Size & Color Aggregator (excludes cancelled orders)
  const aggregator = useMemo(() => {
    const map = new Map<
      string,
      { sku: string; product_name: string; color_name: string; size: string; qty: number }
    >();

    for (const order of orders) {
      if (order.order_status === "cancelled") continue;
      for (const item of order.items || []) {
        const key = `${item.sku}`;
        const existing = map.get(key);
        if (existing) {
          existing.qty += item.quantity;
        } else {
          map.set(key, {
            sku: item.sku,
            product_name: item.product_name,
            color_name: item.color_name,
            size: item.size,
            qty: item.quantity,
          });
        }
      }
    }

    return Array.from(map.values()).sort((a, b) =>
      a.sku.localeCompare(b.sku)
    );
  }, [orders]);

  const totalUnits = aggregator.reduce((s, r) => s + r.qty, 0);
  const totalRevenuePaise = orders
    .filter((o) => o.order_status !== "cancelled")
    .reduce((s, o) => s + o.total_paise, 0);

  if (!authenticated) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 sm:px-6">
        <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center">
          <Lock className="mx-auto h-8 w-8 text-stone-900" />
          <h1 className="mt-4 text-2xl font-bold text-stone-900">
            Admin Access
          </h1>
          <p className="mt-1 text-xs text-stone-500">
            Enter your `ADMIN_PASSWORD` from `.env.local`
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Admin password"
              className="w-full rounded-xl border border-stone-300 px-4 py-2.5 text-sm outline-none focus:border-stone-900"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-stone-900 py-3 text-sm font-semibold text-white hover:bg-stone-800 disabled:bg-stone-400"
            >
              {loading ? "Checking..." : "Unlock Dashboard"}
            </button>
            {errorMsg && (
              <p className="text-xs font-medium text-red-600">{errorMsg}</p>
            )}
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-12 sm:px-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-6">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">
            Store Admin Dashboard
          </h1>
          <p className="mt-1 text-xs text-stone-500">
            {orders.length} orders · {totalUnits} active units ·{" "}
            {formatPaise(totalRevenuePaise)} gross value
          </p>
        </div>
        <button
          type="button"
          onClick={() => fetchOrders(password)}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-800 hover:border-stone-900"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {/* 1. PRE-BOOK SIZE & COLOR AGGREGATOR */}
      <section className="rounded-2xl border border-stone-200 bg-white p-6">
        <div className="flex items-center gap-2">
          <Layers className="h-5 w-5 text-stone-900" />
          <h2 className="text-base font-bold text-stone-900">
            Pre-Book Size & Color Aggregator
          </h2>
        </div>
        <p className="mt-1 text-xs text-stone-500">
          Exact blank t-shirt count across all non-cancelled orders.
        </p>

        {aggregator.length === 0 ? (
          <p className="mt-4 text-xs text-stone-500">No active order items yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-stone-200 bg-stone-50 font-semibold text-stone-700 uppercase">
                <tr>
                  <th className="px-4 py-2.5">SKU</th>
                  <th className="px-4 py-2.5">Product</th>
                  <th className="px-4 py-2.5">Color</th>
                  <th className="px-4 py-2.5">Size</th>
                  <th className="px-4 py-2.5 text-right">Qty Needed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {aggregator.map((row) => (
                  <tr key={row.sku}>
                    <td className="px-4 py-2.5 font-mono text-stone-600">
                      {row.sku}
                    </td>
                    <td className="px-4 py-2.5 font-medium text-stone-900">
                      {row.product_name}
                    </td>
                    <td className="px-4 py-2.5 text-stone-700">
                      {row.color_name}
                    </td>
                    <td className="px-4 py-2.5 font-semibold text-stone-900">
                      {row.size}
                    </td>
                    <td className="px-4 py-2.5 text-right text-sm font-bold text-stone-900">
                      {row.qty}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* 2. ORDERS MANAGEMENT */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Package className="h-5 w-5 text-stone-900" />
          <h2 className="text-base font-bold text-stone-900">Orders</h2>
        </div>

        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="rounded-2xl border border-stone-200 bg-white p-5 text-xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-100 pb-3">
                <div>
                  <p className="text-sm font-bold text-stone-900">
                    {order.order_number}
                  </p>
                  <p className="mt-0.5 text-stone-600">
                    {order.customer_name} · {order.customer_phone} ·{" "}
                    {order.customer_email}
                  </p>
                  <p className="mt-0.5 text-stone-500">
                    {order.shipping_address.line1},{" "}
                    {order.shipping_address.city}, {order.shipping_address.state}{" "}
                    - {order.shipping_address.pincode}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-stone-900">
                    {formatPaise(order.total_paise)}
                  </p>
                  <p className="mt-0.5 uppercase text-stone-500">
                    {order.payment_method} · {order.payment_status}
                  </p>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
                <ul className="space-y-1 text-stone-700">
                  {order.items.map((item, i) => (
                    <li key={i}>
                      <strong>{item.quantity}×</strong> {item.product_name} (
                      {item.color_name} / {item.size})
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={order.order_status}
                    disabled={savingId === order.id}
                    onChange={(e) =>
                      updateOrder(order.id, { order_status: e.target.value })
                    }
                    className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 font-semibold text-stone-900"
                  >
                    {ORDER_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st.replace("_", " ")}
                      </option>
                    ))}
                  </select>

                  <input
                    type="text"
                    defaultValue={order.tracking_courier || ""}
                    placeholder="Courier"
                    onBlur={(e) => {
                      if (e.target.value !== (order.tracking_courier || "")) {
                        updateOrder(order.id, {
                          tracking_courier: e.target.value,
                        });
                      }
                    }}
                    className="w-28 rounded-lg border border-stone-300 px-2.5 py-1.5"
                  />

                  <input
                    type="text"
                    defaultValue={order.tracking_number || ""}
                    placeholder="AWB / Tracking #"
                    onBlur={(e) => {
                      if (e.target.value !== (order.tracking_number || "")) {
                        updateOrder(order.id, {
                          tracking_number: e.target.value,
                        });
                      }
                    }}
                    className="w-36 rounded-lg border border-stone-300 px-2.5 py-1.5"
                  />

                  {savedId === order.id && (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
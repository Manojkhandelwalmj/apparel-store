"use client";

import { useState, FormEvent } from "react";
import { Search, Package, Truck, CheckCircle2, Clock } from "lucide-react";
import { formatPaise } from "@/config/store";

interface TrackedOrder {
  order_number: string;
  customer_name: string;
  payment_method: string;
  payment_status: string;
  order_status: string;
  total_paise: number;
  tracking_courier: string | null;
  tracking_number: string | null;
  created_at: string;
  items: Array<{
    product_name: string;
    color_name: string;
    size: string;
    quantity: number;
    unit_price_paise: number;
  }>;
}

const STATUS_STEPS = ["placed", "confirmed", "in_production", "shipped", "delivered"];

export default function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [order, setOrder] = useState<TrackedOrder | null>(null);

  async function handleLookup(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setOrder(null);
    setLoading(true);

    try {
      const res = await fetch("/api/track-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ order_number: orderNumber, phone }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Order not found.");
      } else {
        setOrder(data.order);
      }
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const currentStepIdx = order
    ? STATUS_STEPS.indexOf(order.order_status)
    : -1;

  return (
    <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
      <div className="text-center">
        <Package className="mx-auto h-10 w-10 text-stone-900" />
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-stone-900">
          Track Your Order
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          Enter your Order Number (e.g. ORD-2026-77416) and the 10-digit mobile number used at checkout.
        </p>
      </div>

      <form
        onSubmit={handleLookup}
        className="mt-8 space-y-4 rounded-2xl border border-stone-200 bg-white p-6"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-medium text-stone-700">
              Order Number *
            </label>
            <input
              type="text"
              required
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="ORD-2026-77416"
              className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm uppercase outline-none focus:border-stone-900"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-stone-700">
              Mobile Number *
            </label>
            <input
              type="tel"
              required
              maxLength={10}
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
              placeholder="9876543210"
              className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm outline-none focus:border-stone-900"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-stone-900 py-3 text-sm font-semibold text-white transition hover:bg-stone-800 disabled:bg-stone-400"
        >
          <Search className="h-4 w-4" />
          {loading ? "Searching..." : "Track Order"}
        </button>

        {errorMsg && (
          <p className="text-center text-xs font-medium text-red-600">
            {errorMsg}
          </p>
        )}
      </form>

      {order && (
        <div className="mt-8 space-y-6 rounded-2xl border border-stone-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-4">
            <div>
              <p className="text-xs text-stone-500">Order</p>
              <p className="text-lg font-bold text-stone-900">
                {order.order_number}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-stone-500">Status</p>
              <span className="inline-block rounded-full bg-stone-900 px-3 py-1 text-xs font-semibold text-white uppercase">
                {order.order_status.replace("_", " ")}
              </span>
            </div>
          </div>

          {/* Progress Steps */}
          <div className="grid grid-cols-5 gap-2 text-center text-[11px]">
            {STATUS_STEPS.map((step, idx) => {
              const done = currentStepIdx >= idx;
              return (
                <div key={step} className="flex flex-col items-center gap-1">
                  {done ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  ) : (
                    <Clock className="h-5 w-5 text-stone-300" />
                  )}
                  <span className={done ? "font-semibold text-stone-900" : "text-stone-400"}>
                    {step.replace("_", " ")}
                  </span>
                </div>
              );
            })}
          </div>

          {order.tracking_number && (
            <div className="flex items-center gap-2 rounded-xl bg-stone-50 p-3 text-xs text-stone-800">
              <Truck className="h-4 w-4 text-stone-700" />
              <span>
                Courier: <strong>{order.tracking_courier || "Partner"}</strong> · AWB:{" "}
                <strong>{order.tracking_number}</strong>
              </span>
            </div>
          )}

          <div className="border-t border-stone-100 pt-4 text-sm">
            <ul className="space-y-2">
              {order.items.map((item, i) => (
                <li key={i} className="flex justify-between text-xs">
                  <span className="text-stone-700">
                    {item.product_name} ({item.color_name} / {item.size}) × {item.quantity}
                  </span>
                  <span className="font-semibold text-stone-900">
                    {formatPaise(item.unit_price_paise * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex justify-between border-t border-stone-100 pt-3 font-bold text-stone-900">
              <span>Total ({order.payment_method.toUpperCase()} · {order.payment_status})</span>
              <span>{formatPaise(order.total_paise)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
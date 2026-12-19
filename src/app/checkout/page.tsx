"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { CheckCircle2, ShieldCheck, AlertCircle, Truck } from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { STORE_CONFIG, formatPaise } from "@/config/store";

const INDIAN_STATES = [
  "Rajasthan",
  "Gujarat",
  "Madhya Pradesh",
  "Maharashtra",
  "Delhi",
  "Uttar Pradesh",
  "Haryana",
  "Punjab",
  "Karnataka",
  "Other",
];

interface OrderSuccess {
  order_number: string;
  payment_method: "razorpay" | "cod";
  total_paise: number;
}

export default function CheckoutPage() {
  const { items, subtotalPaise, shippingFeePaise, clearCart } = useCart();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("Rajasthan");
  const [pincode, setPincode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"razorpay" | "cod">("cod");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [orderSuccess, setOrderSuccess] = useState<OrderSuccess | null>(null);

  const codFeePaise =
    paymentMethod === "cod" ? STORE_CONFIG.defaults.codFeePaise : 0;
  const totalPaise = subtotalPaise + shippingFeePaise + codFeePaise;
  const isOutsideRajasthan = state !== "Rajasthan";

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: fullName,
          customer_email: email,
          customer_phone: phone,
          shipping_address: { line1, line2, city, state, pincode },
          payment_method: paymentMethod,
          items: items.map((i) => ({
            variant_id: i.variant_id,
            quantity: i.quantity,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        const fieldError = data.details
          ? Object.values(data.details).flat().find(Boolean)
          : null;
        setErrorMsg(
          (fieldError as string) ||
          data.error ||
          "Failed to place order. Please check details."
        );
        setSubmitting(false);
        return;
      }

      clearCart();
      setOrderSuccess({
        order_number: data.order_number,
        payment_method: data.payment_method,
        total_paise: data.total_paise,
      });
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (orderSuccess) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
        <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
        <h1 className="mt-5 text-3xl font-bold tracking-tight text-stone-900">
          Order Placed Successfully
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          Thank you for pre-booking with {STORE_CONFIG.brandName}.
        </p>

        <div className="mt-8 rounded-2xl border border-stone-200 bg-white p-6 text-left text-sm">
          <div className="flex justify-between border-b border-stone-100 pb-3">
            <span className="text-stone-500">Order Number</span>
            <span className="font-bold text-stone-900">
              {orderSuccess.order_number}
            </span>
          </div>
          <div className="flex justify-between border-b border-stone-100 py-3">
            <span className="text-stone-500">Payment Method</span>
            <span className="font-semibold text-stone-900 uppercase">
              {orderSuccess.payment_method === "cod"
                ? "Cash on Delivery (Pending)"
                : "Razorpay Prepaid (Pending Step 8 modal)"}
            </span>
          </div>
          <div className="flex justify-between pt-3">
            <span className="text-stone-500">Total Amount</span>
            <span className="font-bold text-stone-900">
              {formatPaise(orderSuccess.total_paise)}
            </span>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/products"
            className="rounded-full bg-stone-900 px-6 py-3 text-sm font-semibold text-white hover:bg-stone-800"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
        <h1 className="text-2xl font-bold text-stone-900">Your cart is empty</h1>
        <p className="mt-2 text-sm text-stone-600">
          Add a 240 GSM essential tee before heading to checkout.
        </p>
        <Link
          href="/products"
          className="mt-6 inline-block rounded-full bg-stone-900 px-7 py-3 text-sm font-semibold text-white hover:bg-stone-800"
        >
          Shop Drop 01
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <h1 className="text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
        Checkout
      </h1>
      <p className="mt-1 text-sm text-stone-600">
        Guest checkout · Fast delivery across Rajasthan
      </p>

      <form
        onSubmit={handleSubmit}
        className="mt-8 grid gap-10 lg:grid-cols-12"
      >
        {/* LEFT: CUSTOMER & SHIPPING DETAILS */}
        <div className="space-y-6 lg:col-span-7">
          {errorMsg && (
            <div className="flex items-start gap-2.5 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Contact */}
          <div className="rounded-2xl border border-stone-200 bg-white p-6">
            <h2 className="text-sm font-bold tracking-wider text-stone-900 uppercase">
              1. Contact Information
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="text-xs font-medium text-stone-700">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm outline-none focus:border-stone-900"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-stone-700">
                  10-Digit Mobile Number *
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
              <div>
                <label className="text-xs font-medium text-stone-700">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm outline-none focus:border-stone-900"
                />
              </div>
            </div>
          </div>

          {/* Shipping Address */}
          <div className="rounded-2xl border border-stone-200 bg-white p-6">
            <h2 className="text-sm font-bold tracking-wider text-stone-900 uppercase">
              2. Shipping Address
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="text-xs font-medium text-stone-700">
                  House / Flat No., Street, Locality *
                </label>
                <input
                  type="text"
                  required
                  value={line1}
                  onChange={(e) => setLine1(e.target.value)}
                  placeholder="e.g., 42 Housing Board Colony"
                  className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm outline-none focus:border-stone-900"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-medium text-stone-700">
                  Landmark (Optional)
                </label>
                <input
                  type="text"
                  value={line2}
                  onChange={(e) => setLine2(e.target.value)}
                  placeholder="Near main circle / school"
                  className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm outline-none focus:border-stone-900"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-stone-700">
                  City / Town *
                </label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g., Banswara"
                  className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm outline-none focus:border-stone-900"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-stone-700">
                  6-Digit Pincode *
                </label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                  placeholder="327001"
                  className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm outline-none focus:border-stone-900"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-medium text-stone-700">
                  State *
                </label>
                <select
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-stone-900"
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                {isOutsideRajasthan && (
                  <p className="mt-1.5 text-xs font-medium text-amber-700">
                    For Drop 01, we currently deliver only within Rajasthan. Pan-India shipping is launching soon!
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="rounded-2xl border border-stone-200 bg-white p-6">
            <h2 className="text-sm font-bold tracking-wider text-stone-900 uppercase">
              3. Payment Method
            </h2>
            <div className="mt-4 space-y-3">
              <label
                className={`flex cursor-pointer items-start justify-between rounded-xl border p-4 transition ${paymentMethod === "razorpay"
                    ? "border-stone-900 bg-stone-50"
                    : "border-stone-200 hover:border-stone-400"
                  }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === "razorpay"}
                    onChange={() => setPaymentMethod("razorpay")}
                    className="mt-1"
                  />
                  <div>
                    <p className="text-sm font-semibold text-stone-900">
                      Online Payment (UPI / Card / Netbanking)
                    </p>
                    <p className="mt-0.5 text-xs text-stone-500">
                      Powered by Razorpay · Zero extra handling fee
                    </p>
                  </div>
                </div>
                <span className="text-xs font-bold text-emerald-700">₹0 Fee</span>
              </label>

              <label
                className={`flex cursor-pointer items-start justify-between rounded-xl border p-4 transition ${paymentMethod === "cod"
                    ? "border-stone-900 bg-stone-50"
                    : "border-stone-200 hover:border-stone-400"
                  }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === "cod"}
                    onChange={() => setPaymentMethod("cod")}
                    className="mt-1"
                  />
                  <div>
                    <p className="text-sm font-semibold text-stone-900">
                      Cash on Delivery (COD)
                    </p>
                    <p className="mt-0.5 text-xs text-stone-500">
                      Pay on delivery · Includes ₹50 non-refundable handling fee
                    </p>
                  </div>
                </div>
                <span className="text-xs font-bold text-stone-900">
                  +{formatPaise(STORE_CONFIG.defaults.codFeePaise)}
                </span>
              </label>
            </div>
          </div>
        </div>

        {/* RIGHT: ORDER SUMMARY */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border border-stone-200 bg-white p-6">
            <h2 className="text-sm font-bold tracking-wider text-stone-900 uppercase">
              Order Summary
            </h2>

            <ul className="mt-4 divide-y divide-stone-100">
              {items.map((item) => (
                <li key={item.variant_id} className="flex gap-3 py-3">
                  <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-lg border border-stone-200 bg-stone-100">
                    <Image
                      src={item.image}
                      alt={item.product_name}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex flex-1 justify-between text-xs">
                    <div>
                      <p className="font-semibold text-stone-900">
                        {item.product_name}
                      </p>
                      <p className="mt-0.5 text-stone-500">
                        {item.color_name} · {item.size} · Qty {item.quantity}
                      </p>
                    </div>
                    <span className="font-semibold text-stone-900">
                      {formatPaise(item.unit_price_paise * item.quantity)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-4 space-y-2 border-t border-stone-200 pt-4 text-sm">
              <div className="flex justify-between text-stone-600">
                <span>Subtotal</span>
                <span className="font-medium text-stone-900">
                  {formatPaise(subtotalPaise)}
                </span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Shipping</span>
                <span className="font-medium text-stone-900">
                  {shippingFeePaise === 0
                    ? "FREE"
                    : formatPaise(shippingFeePaise)}
                </span>
              </div>
              {paymentMethod === "cod" && (
                <div className="flex justify-between text-stone-600">
                  <span>COD Handling Fee (Non-refundable)</span>
                  <span className="font-medium text-stone-900">
                    {formatPaise(codFeePaise)}
                  </span>
                </div>
              )}
              <div className="flex justify-between border-t border-stone-200 pt-3 text-base font-bold text-stone-900">
                <span>Total</span>
                <span>{formatPaise(totalPaise)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || isOutsideRajasthan}
              className="mt-6 w-full rounded-full bg-stone-900 py-4 text-sm font-semibold text-white transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:bg-stone-300"
            >
              {submitting
                ? "Processing Order..."
                : `Place Order — ${formatPaise(totalPaise)}`}
            </button>

            <div className="mt-4 flex items-center justify-center gap-4 text-[11px] text-stone-500">
              <span className="flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5" /> Server-verified pricing
              </span>
              <span className="flex items-center gap-1">
                <Truck className="h-3.5 w-3.5" /> Rajasthan Delivery
              </span>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
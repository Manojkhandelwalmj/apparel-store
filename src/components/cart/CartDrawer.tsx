"use client";

import Link from "next/link";
import Image from "next/image";
import { X, Minus, Plus, Trash2, ShoppingBag, Truck } from "lucide-react";
import { useCart } from "./CartProvider";
import { STORE_CONFIG, formatPaise } from "@/config/store";

export default function CartDrawer() {
  const {
    items,
    isOpen,
    closeCart,
    updateQuantity,
    removeItem,
    subtotalPaise,
    shippingFeePaise,
    amountToFreeShippingPaise,
  } = useCart();

  if (!isOpen) return null;

  const threshold = STORE_CONFIG.defaults.freeShippingThresholdPaise;
  const progressPercent = Math.min(100, (subtotalPaise / threshold) * 100);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-xs"
        onClick={closeCart}
        aria-hidden="true"
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-stone-900" />
            <h2 className="text-base font-bold text-stone-900">Your Cart</h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close cart"
            className="rounded-full p-1.5 text-stone-500 transition hover:bg-stone-100 hover:text-stone-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free Shipping Progress Bar */}
        <div className="border-b border-stone-200 bg-[#FAF9F6] px-5 py-3">
          <div className="flex items-center gap-2 text-xs font-medium text-stone-800">
            <Truck className="h-4 w-4 shrink-0 text-stone-700" />
            {amountToFreeShippingPaise === 0 && subtotalPaise > 0 ? (
              <span>You&apos;ve unlocked <strong>FREE Shipping</strong> across Rajasthan!</span>
            ) : (
              <span>
                Add <strong>{formatPaise(amountToFreeShippingPaise)}</strong> more for{" "}
                <strong>FREE Shipping</strong>
              </span>
            )}
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-stone-200">
            <div
              className="h-full rounded-full bg-stone-900 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="h-10 w-10 text-stone-300" />
              <p className="mt-3 text-sm font-semibold text-stone-800">
                Your cart is empty
              </p>
              <p className="mt-1 text-xs text-stone-500">
                Explore our 240 GSM essentials before Drop 01 closes.
              </p>
              <Link
                href="/products"
                onClick={closeCart}
                className="mt-5 rounded-full bg-stone-900 px-6 py-2.5 text-xs font-semibold text-white hover:bg-stone-800"
              >
                Shop Drop 01
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-stone-200">
              {items.map((item) => (
                <li key={item.variant_id} className="flex gap-4 py-4">
                  <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl border border-stone-200 bg-stone-100">
                    <Image
                      src={item.image}
                      alt={item.product_name}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>

                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/products/${item.product_slug}`}
                          onClick={closeCart}
                          className="text-sm font-semibold text-stone-900 hover:underline"
                        >
                          {item.product_name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeItem(item.variant_id)}
                          aria-label="Remove item"
                          className="text-stone-400 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="mt-0.5 text-xs text-stone-500">
                        {item.color_name} · Size {item.size}
                        {item.is_preorder && " · Pre-Book"}
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center rounded-full border border-stone-300">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.variant_id, item.quantity - 1)
                          }
                          aria-label="Decrease quantity"
                          className="px-2.5 py-1 text-stone-700 hover:text-stone-950"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-[1.5rem] text-center text-xs font-semibold text-stone-900">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.variant_id, item.quantity + 1)
                          }
                          aria-label="Increase quantity"
                          className="px-2.5 py-1 text-stone-700 hover:text-stone-950"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <span className="text-sm font-bold text-stone-900">
                        {formatPaise(item.unit_price_paise * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer / Checkout CTA */}
        {items.length > 0 && (
          <div className="border-t border-stone-200 bg-[#FAF9F6] px-5 py-4">
            <div className="space-y-1.5 text-sm">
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
            </div>

            <Link
              href="/checkout"
              onClick={closeCart}
              className="mt-4 block w-full rounded-full bg-stone-900 py-3.5 text-center text-sm font-semibold text-white transition hover:bg-stone-800"
            >
              Proceed to Checkout — {formatPaise(subtotalPaise + shippingFeePaise)}
            </Link>
            <p className="mt-2 text-center text-[11px] text-stone-500">
              COD fee (₹50 non-refundable) applies only if selected at checkout.
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}
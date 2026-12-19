"use client";

import Link from "next/link";
import { ShoppingBag, PackageSearch } from "lucide-react";
import { STORE_CONFIG } from "@/config/store";
import { useCart } from "@/components/cart/CartProvider";

export default function Navbar() {
  const { itemCount, openCart } = useCart();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-stone-200 bg-[#FAF9F6]/95 backdrop-blur">
      {/* Announcement Bar */}
      <div className="bg-stone-900 px-4 py-2 text-center text-xs font-medium tracking-wide text-stone-100">
        PRE-BOOK DROP 01 LIVE · FREE SHIPPING ABOVE ₹599 · DELIVERING ACROSS RAJASTHAN
      </div>

      {/* Main Navigation */}
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="text-lg font-bold tracking-[0.2em] text-stone-900 uppercase"
        >
          {STORE_CONFIG.brandName}
        </Link>

        <div className="hidden items-center gap-8 text-sm font-medium text-stone-700 md:flex">
          <Link href="/" className="transition hover:text-stone-950">
            Home
          </Link>
          <Link href="/products" className="transition hover:text-stone-950">
            Shop Drop 01
          </Link>
          <Link href="/track-order" className="transition hover:text-stone-950">
            Track Order
          </Link>
          <Link href="/contact" className="transition hover:text-stone-950">
            Contact
          </Link>
        </div>

        <div className="flex items-center gap-4">
          <Link
            href="/track-order"
            aria-label="Track Order"
            className="rounded-full p-2 text-stone-700 transition hover:bg-stone-200/70 md:hidden"
          >
            <PackageSearch className="h-5 w-5" />
          </Link>

          <button
            type="button"
            onClick={openCart}
            aria-label="Open Cart"
            className="relative flex items-center gap-2 rounded-full border border-stone-300 bg-white px-3.5 py-1.5 text-sm font-medium text-stone-900 transition hover:border-stone-900"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Cart</span>
            {itemCount > 0 && (
              <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-stone-900 px-1 text-[11px] font-bold text-white">
                {itemCount}
              </span>
            )}
          </button>
        </div>
      </nav>
    </header>
  );
}
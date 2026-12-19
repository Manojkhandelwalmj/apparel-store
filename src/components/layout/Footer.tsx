import Link from "next/link";
import { STORE_CONFIG } from "@/config/store";

export default function Footer() {
  return (
    <footer className="border-t border-stone-200 bg-stone-900 text-stone-300">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-3">
        {/* Brand Column */}
        <div>
          <p className="text-base font-bold tracking-[0.2em] text-white uppercase">
            {STORE_CONFIG.brandName}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-stone-400">
            {STORE_CONFIG.tagline}. Crafted in limited batches with dense, breathable cotton built to outlast fast fashion.
          </p>
          <p className="mt-4 text-xs text-stone-500">
            Operated from {STORE_CONFIG.contact.address}
          </p>
        </div>

        {/* Navigation & Policies */}
        <div>
          <p className="text-xs font-semibold tracking-wider text-white uppercase">
            Store & Policies
          </p>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link href="/products" className="hover:text-white">
                Shop Drop 01
              </Link>
            </li>
            <li>
              <Link href="/track-order" className="hover:text-white">
                Track Your Order
              </Link>
            </li>
            <li>
              <Link href="/shipping-returns" className="hover:text-white">
                Shipping & Exchange Policy
              </Link>
            </li>
            <li>
              <Link href="/privacy-policy" className="hover:text-white">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="hover:text-white">
                Terms & Conditions
              </Link>
            </li>
          </ul>
        </div>

        {/* Support Column */}
        <div>
          <p className="text-xs font-semibold tracking-wider text-white uppercase">
            Customer Support
          </p>
          <ul className="mt-4 space-y-2.5 text-sm text-stone-400">
            <li>Email: {STORE_CONFIG.contact.email}</li>
            <li>Phone / WhatsApp: {STORE_CONFIG.contact.phone}</li>
            <li>Hours: Mon – Sat, 10:00 AM – 7:00 PM IST</li>
            <li className="pt-2">
              <Link
                href="/contact"
                className="inline-block border-b border-stone-500 pb-0.5 text-white hover:border-white"
              >
                Send us a message →
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-stone-800 px-4 py-5 text-center text-xs text-stone-500">
        © {new Date().getFullYear()} {STORE_CONFIG.brandName}. All rights reserved.
      </div>
    </footer>
  );
}
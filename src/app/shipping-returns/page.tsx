import { STORE_CONFIG } from "@/config/store";

export default function ShippingReturnsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-16 text-stone-700 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight text-stone-900">
        Shipping & Exchange Policy
      </h1>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-stone-900">1. Shipping Coverage & Charges</h2>
        <p>
          For Drop 01, {STORE_CONFIG.brandName} currently ships exclusively within{" "}
          <strong>Rajasthan</strong>. Orders above <strong>₹599</strong> qualify for{" "}
          <strong>Free Shipping</strong>. A flat shipping charge of <strong>₹60</strong> applies to orders below ₹599.
        </p>
        <p>
          If you select Cash on Delivery (COD), a flat <strong>₹50 non-refundable COD handling fee</strong> is added at checkout.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-stone-900">2. Pre-Book Dispatch & Delivery Timeline</h2>
        <p>{STORE_CONFIG.policies.dispatchNote}</p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-stone-900">
          3. {STORE_CONFIG.policies.exchangeWindowDays}-Day Size Exchange & Damaged Items
        </h2>
        <p>
          Because our pre-book drops are crafted in small batches, we do not offer monetary refunds for change of mind. However, we offer a hassle-free{" "}
          <strong>{STORE_CONFIG.policies.exchangeWindowDays}-day size exchange</strong> (subject to stock availability) or full replacement if you receive a defective or wrong item.
        </p>
        <ul className="list-disc space-y-1.5 pl-5 text-sm">
          <li>Items must be unworn, unwashed, and returned with original tags intact.</li>
          <li>An uncut package opening (unboxing) video is mandatory to claim transit damage or missing items.</li>
          <li>COD handling fees (₹50) and shipping charges are non-refundable.</li>
          <li>
            To initiate an exchange, contact us at <strong>{STORE_CONFIG.contact.email}</strong> or WhatsApp{" "}
            <strong>{STORE_CONFIG.contact.phone}</strong> with your Order Number.
          </li>
        </ul>
      </section>
    </div>
  );
}
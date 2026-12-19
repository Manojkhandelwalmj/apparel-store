import { STORE_CONFIG } from "@/config/store";

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-16 text-stone-700 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight text-stone-900">
        Terms & Conditions
      </h1>
      <p>
        By accessing and placing an order on {STORE_CONFIG.brandName}, you agree to the following terms:
      </p>
      <ul className="list-disc space-y-2 pl-5">
        <li>All prices listed are final inclusive retail prices in Indian Rupees (INR).</li>
        <li>Pre-book orders are manufactured against confirmed customer orders and ship on the stated dispatch timeline.</li>
        <li>{STORE_CONFIG.brandName} reserves the right to cancel orders with unserviceable pincodes or suspected fraudulent COD activity.</li>
        <li>All disputes are subject to the jurisdiction of courts in Banswara, Rajasthan.</li>
      </ul>
    </div>
  );
}
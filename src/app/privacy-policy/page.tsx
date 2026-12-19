import { STORE_CONFIG } from "@/config/store";

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-16 text-stone-700 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight text-stone-900">
        Privacy Policy
      </h1>
      <p className="text-sm text-stone-500">Last updated: November 2026</p>
      <p>
        {STORE_CONFIG.brandName} (&ldquo;we&rdquo;, &ldquo;our&rdquo;, &ldquo;us&rdquo;), operating from{" "}
        {STORE_CONFIG.contact.address}, respects your privacy and is committed to protecting your personal data.
      </p>
      <h2 className="text-lg font-semibold text-stone-900">Information We Collect</h2>
      <p>
        When you place an order, we collect your name, phone number, email address, and shipping address solely to process, ship, and provide updates on your order.
      </p>
      <h2 className="text-lg font-semibold text-stone-900">Payment Security</h2>
      <p>
        Online payments are processed securely through Razorpay. We never store your card, UPI, or bank credentials on our servers.
      </p>
      <h2 className="text-lg font-semibold text-stone-900">Contact</h2>
      <p>
        For any privacy inquiries, write to <strong>{STORE_CONFIG.contact.email}</strong>.
      </p>
    </div>
  );
}
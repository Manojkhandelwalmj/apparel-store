import { Mail, Phone, MapPin, Clock } from "lucide-react";
import { STORE_CONFIG } from "@/config/store";

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight text-stone-900">
        Contact Us
      </h1>
      <p className="mt-3 text-stone-600">
        Have a question about sizing, fabric GSM, or your pre-book order? Reach out directly—we respond within 24 hours.
      </p>

      <div className="mt-10 grid gap-6 sm:grid-cols-2">
        <div className="rounded-xl border border-stone-200 bg-white p-6">
          <Phone className="h-5 w-5 text-stone-900" />
          <h2 className="mt-4 font-semibold text-stone-900">Phone & WhatsApp</h2>
          <p className="mt-1 text-sm text-stone-600">{STORE_CONFIG.contact.phone}</p>
          <a
            href={`https://wa.me/${STORE_CONFIG.contact.whatsappNumber}`}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-block text-sm font-medium text-stone-900 underline"
          >
            Chat on WhatsApp →
          </a>
        </div>

        <div className="rounded-xl border border-stone-200 bg-white p-6">
          <Mail className="h-5 w-5 text-stone-900" />
          <h2 className="mt-4 font-semibold text-stone-900">Email Support</h2>
          <p className="mt-1 text-sm text-stone-600">{STORE_CONFIG.contact.email}</p>
        </div>

        <div className="rounded-xl border border-stone-200 bg-white p-6">
          <MapPin className="h-5 w-5 text-stone-900" />
          <h2 className="mt-4 font-semibold text-stone-900">Registered Location</h2>
          <p className="mt-1 text-sm text-stone-600">{STORE_CONFIG.contact.address}</p>
        </div>

        <div className="rounded-xl border border-stone-200 bg-white p-6">
          <Clock className="h-5 w-5 text-stone-900" />
          <h2 className="mt-4 font-semibold text-stone-900">Support Hours</h2>
          <p className="mt-1 text-sm text-stone-600">
            Monday – Saturday, 10:00 AM – 7:00 PM IST
          </p>
        </div>
      </div>
    </div>
  );
}
export const STORE_CONFIG = {
  brandName: "BRAND_PLACEHOLDER", // Change in 1 place once your brand name is finalized
  tagline: "Heavyweight 240 GSM Essentials · Engineered for Everyday Wear",
  contact: {
    email: "manoj32412@gmail.com",
    phone: "+91 6367936385",
    whatsappNumber: "916367936385",
    address: "Banswara, Rajasthan, India",
  },
  defaults: {
    currency: "INR",
    currencySymbol: "₹",
    gstEnabled: false,
    allowedStates: ["Rajasthan"] as string[],
    freeShippingThresholdPaise: 59900, // ₹599
    shippingFeePaise: 6000, // ₹60
    codEnabled: true,
    codFeePaise: 5000, // ₹50 non-refundable COD handling fee
  },
  policies: {
    exchangeWindowDays: 7,
    dispatchNote:
      "Pre-book orders ship on the scheduled dispatch date. Delivery within Rajasthan takes 3–5 business days post-dispatch.",
  },
} as const;

export function formatPaise(paise: number): string {
  const rupees = paise / 100;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: rupees % 1 === 0 ? 0 : 2,
  }).format(rupees);
}
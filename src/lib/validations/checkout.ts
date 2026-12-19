import { z } from "zod";

export const checkoutItemSchema = z.object({
  variant_id: z.string().uuid("Invalid product variant ID"),
  quantity: z.number().int().min(1).max(10),
});

export const checkoutSchema = z.object({
  customer_name: z.string().trim().min(2, "Enter your full name"),
  customer_email: z.string().trim().email("Enter a valid email address"),
  customer_phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  shipping_address: z.object({
    line1: z.string().trim().min(5, "Enter complete street / house address"),
    line2: z.string().trim().optional(),
    city: z.string().trim().min(2, "Enter your city or town"),
    state: z.string().trim().min(2, "Select your state"),
    pincode: z
      .string()
      .trim()
      .regex(/^\d{6}$/, "Enter a valid 6-digit Indian pincode"),
  }),
  payment_method: z.enum(["razorpay", "cod"]),
  items: z.array(checkoutItemSchema).min(1, "Your cart is empty"),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
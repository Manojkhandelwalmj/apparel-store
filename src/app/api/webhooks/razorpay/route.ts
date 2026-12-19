import crypto from "crypto";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get("x-razorpay-signature");
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

    if (!webhookSecret || webhookSecret === "placeholder" || !signature) {
      return NextResponse.json({ error: "Invalid webhook setup." }, { status: 400 });
    }

    const expected = crypto
      .createHmac("sha256", webhookSecret)
      .update(rawBody)
      .digest("hex");

    if (expected !== signature) {
      return NextResponse.json({ error: "Invalid webhook signature." }, { status: 400 });
    }

    const event = JSON.parse(rawBody);
    const paymentEntity = event?.payload?.payment?.entity;
    const rzpOrderId = paymentEntity?.order_id;
    const rzpPaymentId = paymentEntity?.id;

    if (!rzpOrderId) {
      return NextResponse.json({ received: true });
    }

    const supabase = createAdminClient();

    if (event.event === "payment.captured") {
      await supabase
        .from("orders")
        .update({
          payment_status: "paid",
          order_status: "confirmed",
          razorpay_payment_id: rzpPaymentId,
          updated_at: new Date().toISOString(),
        })
        .eq("razorpay_order_id", rzpOrderId)
        .neq("payment_status", "paid"); // Idempotent check
    } else if (event.event === "payment.failed") {
      await supabase
        .from("orders")
        .update({
          payment_status: "failed",
          updated_at: new Date().toISOString(),
        })
        .eq("razorpay_order_id", rzpOrderId)
        .eq("payment_status", "pending");
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("Razorpay webhook error:", err);
    return NextResponse.json({ error: "Webhook error" }, { status: 500 });
  }
}
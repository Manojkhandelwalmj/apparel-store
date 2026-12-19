import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  try {
    const { order_number, phone } = await request.json();
    const cleanOrder = String(order_number || "").trim().toUpperCase();
    const cleanPhone = String(phone || "").replace(/\D/g, "");

    if (!cleanOrder || cleanPhone.length !== 10) {
      return NextResponse.json(
        { error: "Enter a valid Order Number and 10-digit mobile number." },
        { status: 400 }
      );
    }

    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("orders")
      .select(
        "order_number, customer_name, payment_method, payment_status, order_status, total_paise, items, tracking_courier, tracking_number, created_at"
      )
      .eq("order_number", cleanOrder)
      .eq("customer_phone", cleanPhone)
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: "No order found matching that Order Number and mobile number." },
        { status: 404 }
      );
    }

    return NextResponse.json({ order: data });
  } catch {
    return NextResponse.json(
      { error: "Unable to look up order right now." },
      { status: 500 }
    );
  }
}
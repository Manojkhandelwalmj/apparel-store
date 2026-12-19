import Razorpay from "razorpay";
import { NextResponse } from "next/server";
import { checkoutSchema } from "@/lib/validations/checkout";
import { createAdminClient } from "@/lib/supabase/admin";

function generateOrderNumber(): string {
  const year = new Date().getFullYear();
  const rand = Math.floor(10000 + Math.random() * 90000);
  return `ORD-${year}-${rand}`;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = checkoutSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please check your details and try again.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const supabase = createAdminClient();

    // 1. Load live store rules from Supabase
    const { data: settings, error: settingsError } = await supabase
      .from("store_settings")
      .select("*")
      .eq("id", 1)
      .single();

    if (settingsError || !settings) {
      console.error("store_settings error:", settingsError);
      return NextResponse.json(
        { error: `Unable to load store configuration: ${settingsError?.message || "Row missing"}` },
        { status: 500 }
      );
    }

    // 2. Enforce Rajasthan-only geographic lock (unless 'ALL' is enabled)
    const allowedStates: string[] = settings.allowed_states || ["Rajasthan"];
    const allowsAll = allowedStates.some((s) => s.toUpperCase() === "ALL");
    const isStateAllowed =
      allowsAll ||
      allowedStates.some(
        (s) => s.toLowerCase() === input.shipping_address.state.toLowerCase()
      );

    if (!isStateAllowed) {
      return NextResponse.json(
        {
          error: `We currently deliver only within ${allowedStates.join(
            ", "
          )}. Pan-India shipping will launch soon!`,
        },
        { status: 400 }
      );
    }

    // 3. Enforce COD availability toggle
    if (input.payment_method === "cod" && !settings.cod_enabled) {
      return NextResponse.json(
        { error: "Cash on Delivery is currently disabled." },
        { status: 400 }
      );
    }

    // 4. Fetch real product & variant prices from database (NEVER trust client prices)
    const variantIds = input.items.map((i) => i.variant_id);
    const { data: variants, error: variantsError } = await supabase
      .from("product_variants")
      .select("id, sku, size, color_name, price_override_paise, stock_quantity, products(id, name, base_price_paise, is_active)")
      .in("id", variantIds);

    if (variantsError || !variants || variants.length === 0) {
      return NextResponse.json(
        { error: "Could not verify cart items." },
        { status: 400 }
      );
    }

    let subtotalPaise = 0;
    const orderItemsSnapshot: Array<{
      variant_id: string;
      sku: string;
      product_name: string;
      color_name: string;
      size: string;
      unit_price_paise: number;
      quantity: number;
    }> = [];

    for (const reqItem of input.items) {
      const dbVariant = variants.find((v) => v.id === reqItem.variant_id);
      if (!dbVariant) {
        return NextResponse.json(
          { error: "One or more items in your cart are no longer available." },
          { status: 400 }
        );
      }

      const product = Array.isArray(dbVariant.products)
        ? dbVariant.products[0]
        : dbVariant.products;

      if (!product || !product.is_active) {
        return NextResponse.json(
          { error: "A product in your cart is currently unavailable." },
          { status: 400 }
        );
      }

      if (dbVariant.stock_quantity < reqItem.quantity) {
        return NextResponse.json(
          {
            error: `Only ${dbVariant.stock_quantity} left for ${product.name} (${dbVariant.color_name} / ${dbVariant.size}).`,
          },
          { status: 409 }
        );
      }

      const unitPrice =
        dbVariant.price_override_paise ?? product.base_price_paise;
      subtotalPaise += unitPrice * reqItem.quantity;

      orderItemsSnapshot.push({
        variant_id: dbVariant.id,
        sku: dbVariant.sku,
        product_name: product.name,
        color_name: dbVariant.color_name,
        size: dbVariant.size,
        unit_price_paise: unitPrice,
        quantity: reqItem.quantity,
      });
    }

    // 5. Calculate shipping & non-refundable COD fee server-side
    const shippingFeePaise =
      subtotalPaise >= settings.free_shipping_threshold_paise
        ? 0
        : settings.shipping_fee_paise;
    const codFeePaise =
      input.payment_method === "cod" ? settings.cod_fee_paise : 0;
    const totalPaise = subtotalPaise + shippingFeePaise + codFeePaise;
    const orderNumber = generateOrderNumber();

    // 6. Atomically lock stock & insert order row
    const { data: orderId, error: rpcError } = await supabase.rpc(
      "create_order_atomic",
      {
        p_order_number: orderNumber,
        p_customer_name: input.customer_name,
        p_customer_email: input.customer_email,
        p_customer_phone: input.customer_phone,
        p_shipping_address: input.shipping_address,
        p_items: orderItemsSnapshot,
        p_payment_method: input.payment_method,
        p_subtotal_paise: subtotalPaise,
        p_shipping_fee_paise: shippingFeePaise,
        p_cod_fee_paise: codFeePaise,
        p_total_paise: totalPaise,
      }
    );

    if (rpcError) {
      return NextResponse.json(
        { error: rpcError.message || "Could not place order. Please retry." },
        { status: 409 }
      );
    }

    return NextResponse.json({
      success: true,
      order_id: orderId,
      order_number: orderNumber,
      payment_method: input.payment_method,
      subtotal_paise: subtotalPaise,
      shipping_fee_paise: shippingFeePaise,
      cod_fee_paise: codFeePaise,
      total_paise: totalPaise,
    });
  } catch (err) {
    console.error("Checkout API error:", err);
    return NextResponse.json(
      { error: "Unexpected server error while placing order." },
      { status: 500 }
    );
  }
}
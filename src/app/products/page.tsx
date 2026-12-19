import { createClient } from "@/lib/supabase/client";
import ProductCard from "@/components/products/ProductCard";
import { Product } from "@/types/database";
import { STORE_CONFIG } from "@/config/store";

export const revalidate = 60;

async function getAllProducts(): Promise<Product[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("products")
    .select("*, product_variants(*)")
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching catalog:", error.message);
    return [];
  }

  return (data as Product[]) || [];
}

export default async function ProductsPage() {
  const products = await getAllProducts();

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div className="border-b border-stone-200 pb-8">
        <p className="text-xs font-semibold tracking-widest text-stone-500 uppercase">
          {STORE_CONFIG.brandName} · Drop 01
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-stone-900">
          All Essentials
        </h1>
        <p className="mt-2 max-w-xl text-sm text-stone-600">
          Small-batch heavyweight pieces crafted from 240 GSM super-combed pure cotton. Pre-book your size before batch close.
        </p>
      </div>

      {products.length > 0 ? (
        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-2xl border border-dashed border-stone-300 bg-white p-12 text-center">
          <p className="text-sm text-stone-600">No active products available right now.</p>
        </div>
      )}
    </div>
  );
}
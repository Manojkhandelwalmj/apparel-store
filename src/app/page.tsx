import Link from "next/link";
import { ShieldCheck, Layers, Sparkles, Truck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { STORE_CONFIG } from "@/config/store";
import ProductCard from "@/components/products/ProductCard";
import { Product } from "@/types/database";

export const revalidate = 60; // Refresh catalog cache every 60 seconds

async function getFeaturedProducts(): Promise<Product[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("products")
    .select("*, product_variants(*)")
    .eq("is_active", true)
    .order("created_at", { ascending: false })
    .limit(6);

  if (error) {
    console.error("Error fetching featured products:", error.message);
    return [];
  }

  return (data as Product[]) || [];
}

export default async function HomePage() {
  const products = await getFeaturedProducts();

  return (
    <div>
      {/* 1. HERO SECTION */}
      <section className="border-b border-stone-200 bg-stone-900 text-stone-100">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-28">
          <div className="max-w-2xl">
            <span className="inline-block rounded-full border border-stone-700 bg-stone-800/80 px-3.5 py-1 text-xs font-semibold tracking-widest text-amber-200 uppercase">
              Pre-Book Drop 01 · Limited Batch
            </span>
            <h1 className="mt-6 text-4xl font-bold tracking-tight text-white sm:text-5xl md:text-6xl">
              Built on Fabric First. Zero Compromise.
            </h1>
            <p className="mt-5 text-base leading-relaxed text-stone-300 sm:text-lg">
              Most tees lose their collar shape and fade after five washes.{" "}
              <span className="font-semibold text-white">
                {STORE_CONFIG.brandName}
              </span>{" "}
              is engineered with dense 240 GSM super-combed pure cotton—enzyme bio-washed for a structured drape that holds up wear after wear.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/products"
                className="rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-stone-900 transition hover:bg-stone-200"
              >
                Pre-Book Drop 01
              </Link>
              <a
                href="#fabric-standard"
                className="rounded-full border border-stone-600 px-7 py-3.5 text-sm font-semibold text-stone-200 transition hover:border-white hover:text-white"
              >
                Explore Our Fabric
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FEATURED DROP 01 PRODUCTS */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-24">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-widest text-stone-500 uppercase">
              Made to Order · Zero Deadstock
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
              Drop 01 Essentials
            </h2>
          </div>
          <Link
            href="/products"
            className="text-sm font-semibold text-stone-900 underline underline-offset-4 hover:text-stone-600"
          >
            View all pieces →
          </Link>
        </div>

        {products.length > 0 ? (
          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-2xl border border-dashed border-stone-300 bg-white p-12 text-center">
            <p className="text-sm text-stone-600">
              No active products found. Verify your Supabase `.env.local` keys and that the sample product is marked `is_active = true`.
            </p>
          </div>
        )}
      </section>

      {/* 3. FABRIC CRAFTSMANSHIP USP SHOWCASE */}
      <section
        id="fabric-standard"
        className="border-t border-stone-200 bg-white py-16 md:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-widest text-stone-500 uppercase">
              Why {STORE_CONFIG.brandName} Feels Different
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
              The 240 GSM Standard
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-base">
              Standard retail t-shirts use thin 140–160 GSM carded cotton that turns sheer and twists at the seams. Every piece we knit starts at the yarn level.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-stone-200 bg-[#FAF9F6] p-6">
              <Layers className="h-6 w-6 text-stone-900" />
              <h3 className="mt-4 text-base font-bold text-stone-900">
                240 GSM Heavyweight
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">
                High-density single-jersey knit that gives a clean, structured fall without feeling stiff or trapping heat.
              </p>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-[#FAF9F6] p-6">
              <Sparkles className="h-6 w-6 text-stone-900" />
              <h3 className="mt-4 text-base font-bold text-stone-900">
                100% Super-Combed Cotton
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">
                Short, brittle fibers are combed out before spinning—leaving long-staple cotton that resists pilling and fuzz.
              </p>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-[#FAF9F6] p-6">
              <ShieldCheck className="h-6 w-6 text-stone-900" />
              <h3 className="mt-4 text-base font-bold text-stone-900">
                Enzyme Bio-Washed
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">
                Pre-washed and compacted at the mill to lock in dimensions—eliminating sudden post-wash shrinkage and collar sag.
              </p>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-[#FAF9F6] p-6">
              <Truck className="h-6 w-6 text-stone-900" />
              <h3 className="mt-4 text-base font-bold text-stone-900">
                Small-Batch Pre-Book
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">
                Knitted and finished against confirmed pre-book orders so every rupee goes into fabric quality—not warehouse waste.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
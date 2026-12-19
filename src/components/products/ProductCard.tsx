import Link from "next/link";
import Image from "next/image";
import { Product } from "@/types/database";
import { formatPaise } from "@/config/store";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const primaryImage =
    product.images?.[0] ||
    "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1000&q=80";

  // Extract unique color swatches from variants
  const uniqueColors = Array.from(
    new Map(
      (product.product_variants || []).map((v) => [
        v.color_name,
        { name: v.color_name, hex: v.color_hex },
      ])
    ).values()
  );

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group block overflow-hidden rounded-2xl border border-stone-200 bg-white transition hover:border-stone-400 hover:shadow-sm"
    >
      {/* Product Image */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-stone-100">
        <Image
          src={primaryImage}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {product.is_preorder && (
            <span className="rounded-full bg-stone-900 px-3 py-1 text-[11px] font-semibold tracking-wider text-white uppercase">
              Pre-Book
            </span>
          )}
          {product.fabric_specs?.gsm && (
            <span className="rounded-full border border-stone-300 bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-stone-800 backdrop-blur">
              {product.fabric_specs.gsm}
            </span>
          )}
        </div>
      </div>

      {/* Product Info */}
      <div className="p-5">
        <p className="text-xs font-medium tracking-wide text-stone-500 uppercase">
          {product.fabric_specs?.composition || "100% Combed Cotton"}
        </p>
        <h3 className="mt-1 text-base font-semibold text-stone-900 group-hover:underline">
          {product.name}
        </h3>
        <p className="mt-1 line-clamp-1 text-xs text-stone-600">
          {product.tagline}
        </p>

        {/* Price + Color Swatches */}
        <div className="mt-4 flex items-center justify-between">
          <div className="flex items-baseline gap-2">
            <span className="text-base font-bold text-stone-900">
              {formatPaise(product.base_price_paise)}
            </span>
            {product.compare_at_price_paise &&
              product.compare_at_price_paise > product.base_price_paise && (
                <span className="text-xs text-stone-400 line-through">
                  {formatPaise(product.compare_at_price_paise)}
                </span>
              )}
          </div>

          {uniqueColors.length > 0 && (
            <div className="flex items-center gap-1.5">
              {uniqueColors.map((c) => (
                <span
                  key={c.name}
                  title={c.name}
                  style={{ backgroundColor: c.hex }}
                  className="h-4 w-4 rounded-full border border-stone-300"
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
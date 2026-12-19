"use client";
import { useCart } from "@/components/cart/CartProvider";
import { useState, useMemo } from "react";
import Image from "next/image";
import { CalendarClock, Check, ShieldCheck, Sparkles } from "lucide-react";
import { Product } from "@/types/database";
import { formatPaise } from "@/config/store";
import SizeChartModal from "./SizeChartModal";

interface ProductDetailClientProps {
  product: Product;
}

const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL"];

export default function ProductDetailClient({
  product,
}: ProductDetailClientProps) {
  const variants = product.product_variants || [];
  const { addItem } = useCart();

  // Unique colors in order
  const colors = useMemo(() => {
    return Array.from(
      new Map(
        variants.map((v) => [
          v.color_name,
          { name: v.color_name, hex: v.color_hex },
        ])
      ).values()
    );
  }, [variants]);

  const [selectedImage, setSelectedImage] = useState(
    product.images?.[0] ||
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1000&q=80"
  );
  const [selectedColor, setSelectedColor] = useState<string>(
    colors[0]?.name || ""
  );

  // Sizes available for the currently chosen color
  const variantsForColor = useMemo(() => {
    return variants
      .filter((v) => v.color_name === selectedColor)
      .sort((a, b) => SIZE_ORDER.indexOf(a.size) - SIZE_ORDER.indexOf(b.size));
  }, [variants, selectedColor]);

  const [selectedSize, setSelectedSize] = useState<string>(
    variantsForColor.find((v) => v.stock_quantity > 0)?.size ||
      variantsForColor[0]?.size ||
      ""
  );
  const [addedFeedback, setAddedFeedback] = useState(false);

  const activeVariant = variantsForColor.find((v) => v.size === selectedSize);
  const unitPricePaise =
    activeVariant?.price_override_paise ?? product.base_price_paise;
  const isOutOfStock = !activeVariant || activeVariant.stock_quantity <= 0;

  function handleColorChange(colorName: string) {
    setSelectedColor(colorName);
    const nextColorVariants = variants.filter((v) => v.color_name === colorName);
    const stillHasSize = nextColorVariants.some(
      (v) => v.size === selectedSize && v.stock_quantity > 0
    );
    if (!stillHasSize) {
      const fallback = nextColorVariants.find((v) => v.stock_quantity > 0);
      setSelectedSize(fallback?.size || nextColorVariants[0]?.size || "");
    }
  }

  function handleAddClick() {
    if (!activeVariant || isOutOfStock) return;
    addItem({
      variant_id: activeVariant.id,
      product_id: product.id,
      product_name: product.name,
      product_slug: product.slug,
      sku: activeVariant.sku,
      size: activeVariant.size,
      color_name: activeVariant.color_name,
      image: selectedImage,
      unit_price_paise: unitPricePaise,
      max_stock: activeVariant.stock_quantity,
      is_preorder: product.is_preorder,
    });
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 md:py-16">
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
        {/* LEFT: IMAGE GALLERY */}
        <div className="space-y-4">
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-stone-200 bg-stone-100">
            <Image
              src={selectedImage}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
            {product.is_preorder && (
              <span className="absolute top-4 left-4 rounded-full bg-stone-900 px-3.5 py-1.5 text-xs font-semibold tracking-wider text-white uppercase">
                Pre-Book Drop 01
              </span>
            )}
          </div>

          {product.images && product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {product.images.map((imgUrl, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImage(imgUrl)}
                  className={`relative h-20 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                    selectedImage === imgUrl
                      ? "border-stone-900"
                      : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                >
                  <Image
                    src={imgUrl}
                    alt={`${product.name} view ${idx + 1}`}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT: DETAILS, VARIANTS & FABRIC USP */}
        <div>
          <p className="text-xs font-semibold tracking-widest text-stone-500 uppercase">
            {product.fabric_specs?.gsm} · {product.fabric_specs?.composition}
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
            {product.name}
          </h1>
          <p className="mt-2 text-sm text-stone-600">{product.tagline}</p>

          {/* Price */}
          <div className="mt-5 flex items-baseline gap-3">
            <span className="text-2xl font-bold text-stone-900">
              {formatPaise(unitPricePaise)}
            </span>
            {product.compare_at_price_paise &&
              product.compare_at_price_paise > unitPricePaise && (
                <span className="text-sm text-stone-400 line-through">
                  {formatPaise(product.compare_at_price_paise)}
                </span>
              )}
            <span className="text-xs text-stone-500">Inclusive of all taxes</span>
          </div>

          {/* Pre-Book Dispatch Banner */}
          {product.is_preorder && (
            <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-300/80 bg-amber-50/80 p-3.5 text-xs text-amber-950">
              <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <div>
                <p className="font-semibold">Made-to-Order Pre-Book Item</p>
                <p className="mt-0.5 text-amber-900/90">
                  {product.preorder_dispatch_date ||
                    "Dispatches within 10–12 days of pre-book batch closing."}
                </p>
              </div>
            </div>
          )}

          {/* Color Selector */}
          {colors.length > 0 && (
            <div className="mt-7">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold tracking-wider text-stone-700 uppercase">
                  Color:{" "}
                  <span className="font-normal text-stone-900">
                    {selectedColor}
                  </span>
                </span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-3">
                {colors.map((c) => {
                  const active = c.name === selectedColor;
                  return (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => handleColorChange(c.name)}
                      className={`flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                        active
                          ? "border-stone-900 bg-stone-900 text-white"
                          : "border-stone-300 bg-white text-stone-800 hover:border-stone-500"
                      }`}
                    >
                      <span
                        style={{ backgroundColor: c.hex }}
                        className="h-3.5 w-3.5 rounded-full border border-stone-400"
                      />
                      {c.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Size Selector */}
          <div className="mt-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold tracking-wider text-stone-700 uppercase">
                Select Size
              </span>
              <SizeChartModal
                sizeChart={product.size_chart}
                productName={product.name}
              />
            </div>

            <div className="mt-2.5 grid grid-cols-5 gap-2.5">
              {variantsForColor.map((variant) => {
                const isSelected = variant.size === selectedSize;
                const soldOut = variant.stock_quantity <= 0;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    disabled={soldOut}
                    onClick={() => setSelectedSize(variant.size)}
                    className={`rounded-xl border py-2.5 text-sm font-semibold transition ${
                      soldOut
                        ? "cursor-not-allowed border-stone-200 bg-stone-100 text-stone-400 line-through"
                        : isSelected
                          ? "border-stone-900 bg-stone-900 text-white"
                          : "border-stone-300 bg-white text-stone-900 hover:border-stone-900"
                    }`}
                  >
                    {variant.size}
                  </button>
                );
              })}
            </div>

            {activeVariant && (
              <p className="mt-2 text-xs text-stone-500">
                SKU: {activeVariant.sku} ·{" "}
                {activeVariant.stock_quantity > 0
                  ? `${activeVariant.stock_quantity} slots left in current batch`
                  : "Out of stock"}
              </p>
            )}
          </div>

          {/* Primary CTA Button */}
          <div className="mt-7">
            <button
              type="button"
              disabled={isOutOfStock}
              onClick={handleAddClick}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-stone-900 px-8 py-4 text-sm font-semibold text-white transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:bg-stone-300"
            >
              {isOutOfStock ? (
                "Sold Out"
              ) : addedFeedback ? (
                <>
                  <Check className="h-4 w-4" />
                  Selected (Cart Drawer connects in Step 6)
                </>
              ) : product.is_preorder ? (
                `Pre-Book Now — ${formatPaise(unitPricePaise)}`
              ) : (
                `Add to Cart — ${formatPaise(unitPricePaise)}`
              )}
            </button>
            <p className="mt-2.5 text-center text-xs text-stone-500">
              Free shipping above ₹599 · Delivering across Rajasthan · Prepaid & COD available
            </p>
          </div>

          {/* Description & Fabric Craftsmanship Specs */}
          <div className="mt-9 space-y-6 border-t border-stone-200 pt-7">
            <div>
              <h2 className="text-sm font-bold tracking-wider text-stone-900 uppercase">
                About the Garment
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">
                {product.description}
              </p>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-5">
              <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-stone-900 uppercase">
                <Sparkles className="h-4 w-4" />
                Fabric & Construction Specs
              </div>
              <dl className="mt-3.5 grid grid-cols-2 gap-x-4 gap-y-3 text-xs">
                <div>
                  <dt className="text-stone-500">Fabric Weight</dt>
                  <dd className="mt-0.5 font-semibold text-stone-900">
                    {product.fabric_specs?.gsm}
                  </dd>
                </div>
                <div>
                  <dt className="text-stone-500">Yarn Composition</dt>
                  <dd className="mt-0.5 font-semibold text-stone-900">
                    {product.fabric_specs?.composition}
                  </dd>
                </div>
                <div>
                  <dt className="text-stone-500">Surface Finish</dt>
                  <dd className="mt-0.5 font-semibold text-stone-900">
                    {product.fabric_specs?.finish}
                  </dd>
                </div>
                <div>
                  <dt className="text-stone-500">Silhouette / Fit</dt>
                  <dd className="mt-0.5 font-semibold text-stone-900">
                    {product.fabric_specs?.fit}
                  </dd>
                </div>
              </dl>
              <div className="mt-3.5 border-t border-stone-100 pt-3 text-xs">
                <span className="font-semibold text-stone-800">Wash Care: </span>
                <span className="text-stone-600">
                  {product.fabric_specs?.wash_care}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-stone-600">
              <ShieldCheck className="h-4 w-4 text-stone-800" />
              <span>7-day size exchange guarantee on unworn items with tags intact.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import ProductDetailClient from "@/components/products/ProductDetailClient";
import { Product } from "@/types/database";

export const revalidate = 60;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const supabase = createClient();

  const { data, error } = await supabase
    .from("products")
    .select("*, product_variants(*)")
    .eq("slug", slug)
    .eq("is_active", true)
    .single();

  if (error || !data) {
    notFound();
  }

  return <ProductDetailClient product={data as Product} />;
}
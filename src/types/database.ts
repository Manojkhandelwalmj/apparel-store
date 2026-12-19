export interface StoreSettings {
  id: number;
  brand_name: string;
  support_email: string;
  support_phone: string;
  business_address: string;
  gst_enabled: boolean;
  gstin: string | null;
  allowed_states: string[];
  free_shipping_threshold_paise: number;
  shipping_fee_paise: number;
  cod_enabled: boolean;
  cod_fee_paise: number;
}

export interface FabricSpecs {
  gsm: string;
  composition: string;
  finish: string;
  fit: string;
  wash_care: string;
}

export interface SizeChartRow {
  size: string;
  chest_in: number;
  length_in: number;
  shoulder_in: number;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  sku: string;
  size: string;
  color_name: string;
  color_hex: string;
  price_override_paise: number | null;
  stock_quantity: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  category: string;
  tagline: string;
  description: string;
  fabric_specs: FabricSpecs;
  size_chart: SizeChartRow[];
  base_price_paise: number;
  compare_at_price_paise: number | null;
  is_preorder: boolean;
  preorder_dispatch_date: string | null;
  images: string[];
  is_active: boolean;
  created_at: string;
  product_variants?: ProductVariant[];
}
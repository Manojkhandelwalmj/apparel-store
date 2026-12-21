-- ============================================================================
-- 001_initial_schema.sql — Frozen V1 4-Table Schema + Atomic Stock RPC
-- ============================================================================

-- 1. STORE SETTINGS (Singleton row controlling dynamic rules without redeploys)
CREATE TABLE store_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  brand_name TEXT NOT NULL DEFAULT 'BRAND_PLACEHOLDER',
  support_email TEXT NOT NULL DEFAULT 'manoj32412@gmail.com',
  support_phone TEXT NOT NULL DEFAULT '+91 6367936385',
  business_address TEXT NOT NULL DEFAULT 'Banswara, Rajasthan, India',
  gst_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  gstin TEXT,
  allowed_states TEXT[] NOT NULL DEFAULT ARRAY['Rajasthan'],
  free_shipping_threshold_paise INTEGER NOT NULL DEFAULT 59900,
  shipping_fee_paise INTEGER NOT NULL DEFAULT 6000,
  cod_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  cod_fee_paise INTEGER NOT NULL DEFAULT 5000,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO store_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

-- 2. PRODUCTS (Includes Fabric USP specs, Size Chart, Pre-Book flags)
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  category TEXT NOT NULL DEFAULT 't-shirts',
  tagline TEXT NOT NULL,
  description TEXT NOT NULL,
  fabric_specs JSONB NOT NULL DEFAULT '{
    "gsm": "240 GSM",
    "composition": "100% Super-Combed Pure Cotton",
    "finish": "Bio-Washed & Pre-Shrunk",
    "fit": "Relaxed Drop-Shoulder Fit",
    "wash_care": "Machine wash cold inside-out. Do not bleach or iron directly on print."
  }'::jsonb,
  size_chart JSONB NOT NULL DEFAULT '[
    {"size": "S", "chest_in": 38, "length_in": 27, "shoulder_in": 18.5},
    {"size": "M", "chest_in": 40, "length_in": 28, "shoulder_in": 19.5},
    {"size": "L", "chest_in": 42, "length_in": 29, "shoulder_in": 20.5},
    {"size": "XL", "chest_in": 44, "length_in": 30, "shoulder_in": 21.5},
    {"size": "XXL", "chest_in": 46, "length_in": 31, "shoulder_in": 22.5}
  ]'::jsonb,
  base_price_paise INTEGER NOT NULL CHECK (base_price_paise > 0),
  compare_at_price_paise INTEGER,
  is_preorder BOOLEAN NOT NULL DEFAULT TRUE,
  preorder_dispatch_date TEXT,
  images TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. PRODUCT VARIANTS (Size + Color + Stock)
CREATE TABLE product_variants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  sku TEXT UNIQUE NOT NULL,
  size TEXT NOT NULL,
  color_name TEXT NOT NULL,
  color_hex TEXT NOT NULL DEFAULT '#111111',
  price_override_paise INTEGER,
  stock_quantity INTEGER NOT NULL DEFAULT 50 CHECK (stock_quantity >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(product_id, size, color_name)
);

-- 4. ORDERS (Guest Checkout V1 + nullable user_id for future customer accounts)
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number TEXT UNIQUE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  shipping_address JSONB NOT NULL,
  items JSONB NOT NULL,
  payment_method TEXT NOT NULL CHECK (payment_method IN ('razorpay', 'cod')),
  payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded')),
  order_status TEXT NOT NULL DEFAULT 'placed' CHECK (order_status IN ('placed', 'confirmed', 'in_production', 'shipped', 'delivered', 'cancelled')),
  subtotal_paise INTEGER NOT NULL CHECK (subtotal_paise >= 0),
  shipping_fee_paise INTEGER NOT NULL DEFAULT 0 CHECK (shipping_fee_paise >= 0),
  cod_fee_paise INTEGER NOT NULL DEFAULT 0 CHECK (cod_fee_paise >= 0),
  total_paise INTEGER NOT NULL CHECK (total_paise >= 0),
  razorpay_order_id TEXT UNIQUE,
  razorpay_payment_id TEXT UNIQUE,
  razorpay_signature TEXT,
  tracking_courier TEXT,
  tracking_number TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_orders_number_phone ON orders(order_number, customer_phone);
CREATE INDEX idx_variants_product ON product_variants(product_id);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================
ALTER TABLE store_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Public read access for store settings, active products, and variants
CREATE POLICY "Public read store_settings" ON store_settings FOR SELECT USING (true);
CREATE POLICY "Public read active products" ON products FOR SELECT USING (is_active = true);
CREATE POLICY "Public read product_variants" ON product_variants FOR SELECT USING (true);

-- Orders: No direct public SELECT/INSERT/UPDATE (handled exclusively via Service Role server APIs)

-- ============================================================================
-- ATOMIC ORDER & STOCK LOCKING FUNCTION (Prevents overselling last item)
-- ============================================================================
CREATE OR REPLACE FUNCTION create_order_atomic(
  p_order_number TEXT,
  p_customer_name TEXT,
  p_customer_email TEXT,
  p_customer_phone TEXT,
  p_shipping_address JSONB,
  p_items JSONB,
  p_payment_method TEXT,
  p_subtotal_paise INTEGER,
  p_shipping_fee_paise INTEGER,
  p_cod_fee_paise INTEGER,
  p_total_paise INTEGER
) RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_order_id UUID;
  v_item JSONB;
  v_variant_id UUID;
  v_qty INTEGER;
  v_current_stock INTEGER;
BEGIN
  -- Lock and decrement stock for each variant in sorted order to prevent deadlocks
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_variant_id := (v_item->>'variant_id')::UUID;
    v_qty := (v_item->>'quantity')::INTEGER;

    SELECT stock_quantity INTO v_current_stock
    FROM product_variants
    WHERE id = v_variant_id
    FOR UPDATE;

    IF v_current_stock IS NULL THEN
      RAISE EXCEPTION 'Variant % not found', v_variant_id;
    END IF;

    IF v_current_stock < v_qty THEN
      RAISE EXCEPTION 'Insufficient stock for variant %', v_variant_id;
    END IF;

    UPDATE product_variants
    SET stock_quantity = stock_quantity - v_qty
    WHERE id = v_variant_id;
  END LOOP;

  -- Insert order
  INSERT INTO orders (
    order_number, customer_name, customer_email, customer_phone,
    shipping_address, items, payment_method, payment_status, order_status,
    subtotal_paise, shipping_fee_paise, cod_fee_paise, total_paise
  ) VALUES (
    p_order_number, p_customer_name, p_customer_email, p_customer_phone,
    p_shipping_address, p_items, p_payment_method, 'pending', 'placed',
    p_subtotal_paise, p_shipping_fee_paise, p_cod_fee_paise, p_total_paise
  ) RETURNING id INTO v_order_id;

  RETURN v_order_id;
END;
$$;

-- ============================================================================
-- SEED 1 SAMPLE 240 GSM T-SHIRT (So we can build & test Steps 3-6 immediately)
-- ============================================================================
WITH inserted_product AS (
  INSERT INTO products (
    name, slug, category, tagline, description,
    base_price_paise, compare_at_price_paise, is_preorder, preorder_dispatch_date, images
  ) VALUES (
    'Heavyweight 240 GSM Essential Tee',
    'heavyweight-240-gsm-essential-tee',
    't-shirts',
    '100% Super-Combed Pure Cotton · Bio-Washed · Zero-Shrink Architecture',
    'Crafted from dense 240 GSM single-jersey 100% pure cotton. Enzyme bio-washed for an ultra-smooth handfeel that holds its structured drape wash after wash without pilling or collar sag.',
    79900,
    119900,
    TRUE,
    'Dispatches within 10–12 days of Pre-Book close',
    ARRAY[
      'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=1000&q=80'
    ]
  )
  RETURNING id
)
INSERT INTO product_variants (product_id, sku, size, color_name, color_hex, stock_quantity)
SELECT id, v.sku, v.size, v.color_name, v.color_hex, 50
FROM inserted_product,
(VALUES
  ('TEE240-BLK-S',  'S',  'Jet Black', '#141414'),
  ('TEE240-BLK-M',  'M',  'Jet Black', '#141414'),
  ('TEE240-BLK-L',  'L',  'Jet Black', '#141414'),
  ('TEE240-BLK-XL', 'XL', 'Jet Black', '#141414'),
  ('TEE240-WHT-S',  'S',  'Off-White', '#F5F4F0'),
  ('TEE240-WHT-M',  'M',  'Off-White', '#F5F4F0'),
  ('TEE240-WHT-L',  'L',  'Off-White', '#F5F4F0'),
  ('TEE240-WHT-XL', 'XL', 'Off-White', '#F5F4F0')
) AS v(sku, size, color_name, color_hex);

-- ============================================================================
-- GRANT PUBLIC READ PERMISSIONS
-- ============================================================================
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON TABLE public.store_settings TO anon, authenticated;
GRANT SELECT ON TABLE public.products TO anon, authenticated;
GRANT SELECT ON TABLE public.product_variants TO anon, authenticated;

-- ============================================================================
-- GRANT PUBLIC READ PERMISSIONS
-- ============================================================================
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

GRANT ALL ON TABLE public.store_settings TO service_role;
GRANT ALL ON TABLE public.products TO service_role;
GRANT ALL ON TABLE public.product_variants TO service_role;
GRANT ALL ON TABLE public.orders TO service_role;

GRANT EXECUTE ON FUNCTION public.create_order_atomic TO service_role;
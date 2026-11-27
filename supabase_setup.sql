-- ==========================================================
-- VISIONCLOUD CORE - ESQUEMA DE BASE DE DATOS SUPABASE
-- Ejecutar este script en el SQL Editor de Supabase
-- ==========================================================

-- 1. Tabla de Sucursales
CREATE TABLE IF NOT EXISTS public.branches (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  code TEXT NOT NULL,
  address TEXT,
  city TEXT,
  phone TEXT,
  is_main BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Tabla de Pacientes y Recetas
CREATE TABLE IF NOT EXISTS public.patients (
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  dni TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  address TEXT,
  city TEXT,
  birth_date TEXT,
  health_insurance JSONB,
  occupation TEXT,
  prescriptions JSONB DEFAULT '[]'::jsonb,
  notes TEXT,
  total_orders_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Tabla de Productos e Inventario
CREATE TABLE IF NOT EXISTS public.products (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  brand TEXT NOT NULL,
  model TEXT NOT NULL,
  color TEXT,
  shape TEXT,
  material TEXT,
  gender TEXT,
  cost_price NUMERIC DEFAULT 0,
  sale_price NUMERIC DEFAULT 0,
  min_stock INTEGER DEFAULT 3,
  stock_by_branch JSONB DEFAULT '{}'::jsonb,
  measurements JSONB,
  description TEXT,
  image TEXT,
  featured BOOLEAN DEFAULT false,
  is_active_web BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Tabla de Órdenes de Trabajo (Taller Óptico)
CREATE TABLE IF NOT EXISTS public.orders (
  id TEXT PRIMARY KEY,
  patient_id TEXT,
  patient_name TEXT NOT NULL,
  patient_dni TEXT,
  patient_phone TEXT,
  patient_email TEXT,
  prescription_id TEXT,
  prescription_summary TEXT,
  branch_id TEXT,
  branch_name TEXT,
  frame_type TEXT,
  frame_brand TEXT,
  frame_model TEXT,
  frame_color TEXT,
  frame_measurements JSONB,
  lens_category TEXT,
  lens_material TEXT,
  lens_treatments JSONB DEFAULT '[]'::jsonb,
  lens_lab TEXT,
  seller_name TEXT,
  technician_name TEXT,
  estimated_delivery_date TEXT,
  status TEXT DEFAULT 'En laboratorio',
  total_amount NUMERIC DEFAULT 0,
  deposit_amount NUMERIC DEFAULT 0,
  balance_amount NUMERIC DEFAULT 0,
  payment_method TEXT,
  notes TEXT,
  invoice_id TEXT,
  delivered_at TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Tabla de Comprobantes Fiscales (Facturación ARCA)
CREATE TABLE IF NOT EXISTS public.invoices (
  id TEXT PRIMARY KEY,
  invoice_number TEXT NOT NULL,
  type TEXT NOT NULL,
  date TEXT,
  time TEXT,
  client_name TEXT,
  client_dni TEXT,
  client_address TEXT,
  client_tax_condition TEXT,
  branch_id TEXT,
  branch_name TEXT,
  pos_number INTEGER DEFAULT 1,
  payment_method TEXT,
  cae TEXT,
  cae_vto TEXT,
  related_work_order_id TEXT,
  items JSONB DEFAULT '[]'::jsonb,
  subtotal NUMERIC DEFAULT 0,
  vat_rate NUMERIC DEFAULT 21,
  vat_amount NUMERIC DEFAULT 0,
  total NUMERIC DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Tabla de Movimientos de Caja Diaria
CREATE TABLE IF NOT EXISTS public.cash_movements (
  id TEXT PRIMARY KEY,
  date TEXT,
  time TEXT,
  type TEXT NOT NULL,
  category TEXT,
  concept TEXT NOT NULL,
  amount NUMERIC DEFAULT 0,
  payment_method TEXT,
  reference_id TEXT,
  branch_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==========================================================
-- POLÍTICAS DE SEGURIDAD (RLS) - Acceso Completo para Demo
-- ==========================================================
ALTER TABLE public.branches ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow public branches" ON public.branches;
CREATE POLICY "Allow public branches" ON public.branches FOR ALL USING (true) WITH CHECK (true);

ALTER TABLE public.patients ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow public patients" ON public.patients;
CREATE POLICY "Allow public patients" ON public.patients FOR ALL USING (true) WITH CHECK (true);

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow public products" ON public.products;
CREATE POLICY "Allow public products" ON public.products FOR ALL USING (true) WITH CHECK (true);

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow public orders" ON public.orders;
CREATE POLICY "Allow public orders" ON public.orders FOR ALL USING (true) WITH CHECK (true);

ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow public invoices" ON public.invoices;
CREATE POLICY "Allow public invoices" ON public.invoices FOR ALL USING (true) WITH CHECK (true);

ALTER TABLE public.cash_movements ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow public cash_movements" ON public.cash_movements;
CREATE POLICY "Allow public cash_movements" ON public.cash_movements FOR ALL USING (true) WITH CHECK (true);

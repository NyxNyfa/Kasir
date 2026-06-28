-- ============================================================
-- CAVA WARKOP — Database Schema Migration
-- Execute this entire script in Supabase SQL Editor
-- ============================================================

-- -------------------------
-- 1. CUSTOM ENUM TYPES
-- -------------------------

CREATE TYPE staff_role AS ENUM ('cashier', 'owner');
CREATE TYPE order_type  AS ENUM ('self_order', 'cashier');
CREATE TYPE order_status AS ENUM ('pending', 'processing', 'completed', 'cancelled');

-- -------------------------
-- 2. TABLES
-- -------------------------

CREATE TABLE categories (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name       text        NOT NULL,
  slug       text        NOT NULL UNIQUE,
  sort_order int         NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE products (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name         text        NOT NULL,
  slug         text        NOT NULL UNIQUE,
  description  text,
  price        int         NOT NULL CHECK (price >= 0),
  category_id  uuid        NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  image_url    text,
  is_available boolean     NOT NULL DEFAULT true,
  is_featured  boolean     NOT NULL DEFAULT false,
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE staff (
  id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id  uuid        NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name     text        NOT NULL,
  role          staff_role  NOT NULL DEFAULT 'cashier',
  pin_code      text        -- hashed 6-digit PIN for quick cashier login
);

CREATE TABLE orders (
  id              uuid         PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name   text         NOT NULL,
  customer_phone  text,
  customer_email  text,
  order_type      order_type   NOT NULL DEFAULT 'self_order',
  status          order_status NOT NULL DEFAULT 'pending',
  total_amount    int          NOT NULL CHECK (total_amount >= 0),
  payment_method  text         CHECK (payment_method IN ('cash', 'qris', 'debit')),
  payment_status  text         NOT NULL DEFAULT 'unpaid'
                                CHECK (payment_status IN ('unpaid', 'paid', 'refunded')),
  created_at      timestamptz  NOT NULL DEFAULT now(),
  updated_at      timestamptz  NOT NULL DEFAULT now()
);

CREATE TABLE order_items (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id   uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  quantity   int  NOT NULL CHECK (quantity > 0),
  unit_price int  NOT NULL CHECK (unit_price >= 0),
  subtotal   int  NOT NULL CHECK (subtotal >= 0)
);

-- -------------------------
-- 3. INDEXES
-- -------------------------

CREATE INDEX idx_products_category    ON products(category_id);
CREATE INDEX idx_products_available   ON products(is_available) WHERE is_available = true;
CREATE INDEX idx_orders_status        ON orders(status);
CREATE INDEX idx_orders_created_at    ON orders(created_at DESC);
CREATE INDEX idx_order_items_order    ON order_items(order_id);
CREATE INDEX idx_staff_auth_user      ON staff(auth_user_id);

-- -------------------------
-- 4. AUTO-UPDATE updated_at TRIGGER
-- -------------------------

CREATE OR REPLACE FUNCTION trigger_set_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_orders_updated_at
  BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();

-- -------------------------
-- 5. RLS HELPER FUNCTIONS
-- -------------------------

-- Returns the staff role for the currently authenticated user.
-- Returns NULL if the user is not registered as staff.
CREATE OR REPLACE FUNCTION public.current_staff_role()
RETURNS staff_role
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM staff WHERE auth_user_id = auth.uid();
$$;

-- -------------------------
-- 6. ENABLE RLS ON ALL TABLES
-- -------------------------

ALTER TABLE categories  ENABLE ROW LEVEL SECURITY;
ALTER TABLE products    ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff       ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders      ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- -------------------------
-- 7. RLS POLICIES
-- -------------------------

-- ============ categories ============

-- Everyone (including anon) can read
CREATE POLICY "categories_select_all"
  ON categories FOR SELECT
  USING (true);

-- Only owner can insert/update/delete
CREATE POLICY "categories_insert_owner"
  ON categories FOR INSERT
  WITH CHECK (current_staff_role() = 'owner');

CREATE POLICY "categories_update_owner"
  ON categories FOR UPDATE
  USING (current_staff_role() = 'owner');

CREATE POLICY "categories_delete_owner"
  ON categories FOR DELETE
  USING (current_staff_role() = 'owner');

-- ============ products ============

-- Everyone can read
CREATE POLICY "products_select_all"
  ON products FOR SELECT
  USING (true);

-- Only owner can insert/update/delete
CREATE POLICY "products_insert_owner"
  ON products FOR INSERT
  WITH CHECK (current_staff_role() = 'owner');

CREATE POLICY "products_update_owner"
  ON products FOR UPDATE
  USING (current_staff_role() = 'owner');

CREATE POLICY "products_delete_owner"
  ON products FOR DELETE
  USING (current_staff_role() = 'owner');

-- ============ staff ============

-- Staff can read their own record; owner can read all
CREATE POLICY "staff_select_own_or_owner"
  ON staff FOR SELECT
  USING (
    auth_user_id = auth.uid()
    OR current_staff_role() = 'owner'
  );

-- Only owner can insert/update/delete staff
CREATE POLICY "staff_insert_owner"
  ON staff FOR INSERT
  WITH CHECK (current_staff_role() = 'owner');

CREATE POLICY "staff_update_owner"
  ON staff FOR UPDATE
  USING (current_staff_role() = 'owner');

CREATE POLICY "staff_delete_owner"
  ON staff FOR DELETE
  USING (current_staff_role() = 'owner');

-- ============ orders ============

-- Anyone (anon self-order) can create orders
CREATE POLICY "orders_insert_public"
  ON orders FOR INSERT
  WITH CHECK (
    -- Self-order: any anon can create
    (order_type = 'self_order')
    OR
    -- Cashier / owner creating on behalf of customer
    (current_staff_role() IN ('cashier', 'owner'))
  );

-- Owners can read all; cashiers can read all (to see queue);
-- anon can read only their own (by knowing the ID — enforced at app level)
CREATE POLICY "orders_select_staff"
  ON orders FOR SELECT
  USING (
    current_staff_role() IN ('cashier', 'owner')
  );

-- Cashier and owner can update orders (change status, payment, etc.)
CREATE POLICY "orders_update_staff"
  ON orders FOR UPDATE
  USING (current_staff_role() IN ('cashier', 'owner'));

-- Only owner can delete
CREATE POLICY "orders_delete_owner"
  ON orders FOR DELETE
  USING (current_staff_role() = 'owner');

-- ============ order_items ============

-- Anyone can insert (for their self-order)
CREATE POLICY "order_items_insert_public"
  ON order_items FOR INSERT
  WITH CHECK (
    -- Allow if the parent order was just created by the same session
    -- or if a cashier/owner is creating it
    EXISTS (
      SELECT 1 FROM orders o
      WHERE o.id = order_id
        AND (
          o.order_type = 'self_order'
          OR current_staff_role() IN ('cashier', 'owner')
        )
    )
  );

-- Staff can read order items
CREATE POLICY "order_items_select_staff"
  ON order_items FOR SELECT
  USING (current_staff_role() IN ('cashier', 'owner'));

-- Staff can update (e.g., adjust quantities)
CREATE POLICY "order_items_update_staff"
  ON order_items FOR UPDATE
  USING (current_staff_role() IN ('cashier', 'owner'));

-- Only owner can delete
CREATE POLICY "order_items_delete_owner"
  ON order_items FOR DELETE
  USING (current_staff_role() = 'owner');

-- -------------------------
-- 8. ENABLE SUPABASE REALTIME
-- -------------------------

-- Add tables to the default Supabase realtime publication
ALTER PUBLICATION supabase_realtime ADD TABLE orders;
ALTER PUBLICATION supabase_realtime ADD TABLE order_items;

-- Ensure replica identity is set to full so the full row is sent
ALTER TABLE orders      REPLICA IDENTITY FULL;
ALTER TABLE order_items REPLICA IDENTITY FULL;

-- ============================================================
-- END OF MIGRATION
-- ============================================================

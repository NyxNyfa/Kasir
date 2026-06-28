-- ============================================================
-- CAVA WARKOP — Seed Data
-- Jalankan di Supabase SQL Editor setelah migration schema
-- ============================================================

-- Categories
INSERT INTO categories (id, name, slug, sort_order) VALUES
  ('a0000000-0000-0000-0000-000000000001', 'Kopi',        'kopi',        1),
  ('a0000000-0000-0000-0000-000000000002', 'Minuman Saset','minuman-saset',2),
  ('a0000000-0000-0000-0000-000000000003', 'Makanan Utama','makanan-utama',3),
  ('a0000000-0000-0000-0000-000000000004', 'Snack & Pancong','snack-pancong',4);

-- Products
INSERT INTO products (id, name, slug, description, price, category_id, image_url, is_featured) VALUES
  -- Kopi
  ('b0000000-0000-0000-0000-000000000001', 'Kopi Americano',  'kopi-americano',  'Espresso dengan air panas, pahit dan strong.',            10000, 'a0000000-0000-0000-0000-000000000001', '/images/americano.jpg', true),
  ('b0000000-0000-0000-0000-000000000002', 'Kopi Aren',       'kopi-aren',       'Kopi susu dengan gula aren asli, manis legit.',          14000, 'a0000000-0000-0000-0000-000000000001', '/images/kopi-aren.jpg', true),
  ('b0000000-0000-0000-0000-000000000003', 'Kopi Caramel Macchiato', 'kopi-caramel-macchiato', 'Kopi susu dengan saus karamel, creamy.',                 16000, 'a0000000-0000-0000-0000-000000000001', '/images/caramel.jpg', true),

  -- Makanan Utama
  ('b0000000-0000-0000-0000-000000000004', 'Nasi Telur Cava', 'nasi-telur-cava', 'Nasi putih + telur ceplok + sambal kecap khas Cava.',    10000, 'a0000000-0000-0000-0000-000000000003', '/images/nasi-telur.jpg', true),
  ('b0000000-0000-0000-0000-000000000005', 'Mie Dok-dok',     'mie-dok-dok',     'Mie rebus with telur, sayur, dan bakso.',                14000, 'a0000000-0000-0000-0000-000000000003', '/images/mie-dokdok.jpg', false),
  ('b0000000-0000-0000-0000-000000000006', 'Nasi Gila',       'nasi-gila',       'Nasi goreng extra pedas + sosis + telur + kerupuk.',    17000, 'a0000000-0000-0000-0000-000000000003', '/images/nasi-gila.jpg', true),

  -- Snack & Pancong
  ('b0000000-0000-0000-0000-000000000007', 'Pancong Original',        'pancong-original',       'Pancong klasik, gurih di luar lembut di dalam.',          9000, 'a0000000-0000-0000-0000-000000000004', '/images/pancong.jpg', true),
  ('b0000000-0000-0000-0000-000000000008', 'Pancong Coklat Lumer',    'pancong-coklat-lumer',   'Pancong dengan lelehan coklat premium.',                 13000, 'a0000000-0000-0000-0000-000000000004', '/images/pancong-coklat.jpg', true),
  ('b0000000-0000-0000-0000-000000000009', 'Monster Platter',         'monster-platter',        'Platter besar: pancong, kentang goreng, sosis, nugget.', 20000, 'a0000000-0000-0000-0000-000000000004', '/images/monster.jpg', true);

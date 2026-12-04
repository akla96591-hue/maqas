/*
# Create initial tables for "مقاسي الذكي" (single-tenant, no auth)

1. New Tables
- `measurements`: saved AI measurement sessions
  - `id` (uuid, primary key)
  - `gender` (text, not null): 'male' | 'female' | 'kids'
  - `garment` (text, not null): 'shirt' | 'pants' | 'dress' | 'thobe'
  - `height_cm` (numeric, not null): user real height in cm
  - `shoulder_cm` (numeric): shoulder width estimate
  - `chest_cm` (numeric): chest circumference estimate
  - `waist_cm` (numeric): waist width estimate
  - `arm_cm` (numeric): arm length estimate
  - `leg_cm` (numeric): leg length estimate
  - `total_cm` (numeric): total height estimate
  - `size_label` (text): suggested international size (XS..XXL)
  - `size_number` (integer): suggested numeric size (38..52)
  - `created_at` (timestamp)
- `products`: suggested clothing items shown in results
  - `id` (uuid, primary key)
  - `name` (text, not null)
  - `price` (numeric, not null)
  - `image_url` (text, not null)
  - `affiliate_url` (text, default '')
  - `sizes` (text, not null): comma-separated size labels, e.g. 'S,M,L'
  - `category` (text, not null): 'male' | 'female' | 'kids'
  - `garment` (text, not null): 'shirt' | 'pants' | 'dress' | 'thobe'
  - `created_at` (timestamp)
- `partner_leads`: B2B contact form submissions from stores/tailors
  - `id` (uuid, primary key)
  - `store_name` (text, not null)
  - `contact_name` (text, not null)
  - `phone` (text, not null)
  - `email` (text)
  - `plan` (text, not null): 'basic' | 'pro' | 'enterprise'
  - `message` (text)
  - `created_at` (timestamp)

2. Security
- Enable RLS on all three tables.
- Grant SELECT/INSERT to anon + authenticated (no sign-in app).
- Allow anon+authenticated to read measurements & products, insert measurements,
  and insert partner leads (contact form). No update/delete from the client.
*/

CREATE TABLE IF NOT EXISTS measurements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gender text NOT NULL,
  garment text NOT NULL,
  height_cm numeric NOT NULL,
  shoulder_cm numeric,
  chest_cm numeric,
  waist_cm numeric,
  arm_cm numeric,
  leg_cm numeric,
  total_cm numeric,
  size_label text,
  size_number integer,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  price numeric NOT NULL,
  image_url text NOT NULL DEFAULT '',
  affiliate_url text NOT NULL DEFAULT '',
  sizes text NOT NULL DEFAULT '',
  category text NOT NULL,
  garment text NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS partner_leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  store_name text NOT NULL,
  contact_name text NOT NULL,
  phone text NOT NULL,
  email text,
  plan text NOT NULL,
  message text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE measurements ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE partner_leads ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON measurements TO anon, authenticated;
GRANT SELECT ON products TO anon, authenticated;
GRANT INSERT ON partner_leads TO anon, authenticated;

DROP POLICY IF EXISTS "Anyone can read measurements" ON measurements;
CREATE POLICY "Anyone can read measurements"
ON measurements FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Anyone can insert measurements" ON measurements;
CREATE POLICY "Anyone can insert measurements"
ON measurements FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can read products" ON products;
CREATE POLICY "Anyone can read products"
ON products FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Anyone can insert partner leads" ON partner_leads;
CREATE POLICY "Anyone can insert partner leads"
ON partner_leads FOR INSERT
TO anon, authenticated
WITH CHECK (true);

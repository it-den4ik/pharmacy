-- Актуальная схема (дублирует initDb в apps/api/src/db.ts; таблицы создаются при старте API)

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS drug_products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  form TEXT NOT NULL,
  dosage TEXT NOT NULL,
  barcode TEXT,
  source TEXT NOT NULL CHECK (source IN ('system', 'user')),
  owner_user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL,
  CHECK (
    (source = 'system' AND owner_user_id IS NULL)
    OR (source = 'user' AND owner_user_id IS NOT NULL)
  )
);

CREATE TABLE IF NOT EXISTS medications (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  drug_product_id TEXT NOT NULL REFERENCES drug_products(id),
  schedule TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  initial_quantity INTEGER NOT NULL,
  expiry_date DATE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS drug_products_system_unique_idx
  ON drug_products (lower(name), lower(form), lower(dosage))
  WHERE source = 'system';

CREATE UNIQUE INDEX IF NOT EXISTS drug_products_user_unique_idx
  ON drug_products (owner_user_id, lower(name), lower(form), lower(dosage))
  WHERE source = 'user';

CREATE INDEX IF NOT EXISTS drug_products_barcode_idx ON drug_products (barcode) WHERE barcode IS NOT NULL;

CREATE INDEX IF NOT EXISTS medications_user_id_idx ON medications (user_id);
CREATE INDEX IF NOT EXISTS medications_drug_product_id_idx ON medications (drug_product_id);

import "dotenv/config";
import pg from "pg";
import { SYSTEM_DRUG_PRODUCTS } from "./seed/drug-products.js";
import { nanoid } from "nanoid";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is not set. Copy apps/api/.env.example to apps/api/.env and configure PostgreSQL.");
}

export const pool = new pg.Pool({ connectionString });

export async function findOrCreateUserDrugProduct(
  userId: string,
  input: { name: string; form: string; dosage: string; barcode: string | null },
): Promise<string> {
  const name = input.name.trim();
  const form = input.form.trim();
  const dosage = input.dosage.trim();
  const barcode = input.barcode?.trim() || null;

  if (barcode) {
    const byBarcode = await pool.query<{ id: string }>(
      `SELECT id FROM drug_products
       WHERE barcode = $1 AND (source = 'system' OR owner_user_id = $2)
       LIMIT 1`,
      [barcode, userId],
    );
    if (byBarcode.rows[0]) return byBarcode.rows[0].id;
  }

  const existing = await pool.query<{ id: string }>(
    `SELECT id FROM drug_products
     WHERE owner_user_id = $1
       AND lower(name) = lower($2)
       AND lower(form) = lower($3)
       AND lower(dosage) = lower($4)
     LIMIT 1`,
    [userId, name, form, dosage],
  );
  if (existing.rows[0]) return existing.rows[0].id;

  const id = nanoid();
  const now = new Date().toISOString();
  await pool.query(
    `INSERT INTO drug_products (id, name, form, dosage, barcode, source, owner_user_id, created_at, updated_at)
     VALUES ($1, $2, $3, $4, $5, 'user', $6, $7, $8)`,
    [id, name, form, dosage, barcode, userId, now, now],
  );
  return id;
}

async function seedSystemDrugProducts(): Promise<void> {
  const count = await pool.query<{ count: string }>("SELECT COUNT(*)::text AS count FROM drug_products WHERE source = 'system'");
  if (Number(count.rows[0]?.count) > 0) return;

  const now = new Date().toISOString();
  for (const item of SYSTEM_DRUG_PRODUCTS) {
    await pool.query(
      `INSERT INTO drug_products (id, name, form, dosage, barcode, source, owner_user_id, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, 'system', NULL, $6, $7)`,
      [nanoid(), item.name, item.form, item.dosage, item.barcode, now, now],
    );
  }
}

export async function initDb(): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL
    );
  `);

  await pool.query(`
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
  `);

  await pool.query(`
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
  `);

  await pool.query(`
    CREATE UNIQUE INDEX IF NOT EXISTS drug_products_system_unique_idx
    ON drug_products (lower(name), lower(form), lower(dosage))
    WHERE source = 'system';
  `);

  await pool.query(`
    CREATE UNIQUE INDEX IF NOT EXISTS drug_products_user_unique_idx
    ON drug_products (owner_user_id, lower(name), lower(form), lower(dosage))
    WHERE source = 'user';
  `);

  await pool.query(`
    CREATE INDEX IF NOT EXISTS drug_products_barcode_idx ON drug_products (barcode) WHERE barcode IS NOT NULL;
  `);

  await pool.query(`
    CREATE INDEX IF NOT EXISTS medications_user_id_idx ON medications (user_id);
  `);

  await pool.query(`
    CREATE INDEX IF NOT EXISTS medications_drug_product_id_idx ON medications (drug_product_id);
  `);

  await seedSystemDrugProducts();
}

export async function closeDb(): Promise<void> {
  await pool.end();
}

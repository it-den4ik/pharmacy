import "dotenv/config";
import pg from "pg";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is not set. Copy apps/api/.env.example to apps/api/.env and configure PostgreSQL.");
}

export const pool = new pg.Pool({ connectionString });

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
    CREATE TABLE IF NOT EXISTS medications (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      form TEXT NOT NULL,
      dosage TEXT NOT NULL,
      schedule TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      initial_quantity INTEGER NOT NULL,
      expiry_date DATE NOT NULL,
      reminders_enabled BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL
    );
  `);

  await pool.query(`
    CREATE INDEX IF NOT EXISTS medications_user_id_idx ON medications (user_id);
  `);
}

export async function closeDb(): Promise<void> {
  await pool.end();
}

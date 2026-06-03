import type { DrugProduct, DrugProductSource } from "./types.js";
import { findOrCreateUserDrugProduct, pool } from "./db.js";

type DrugProductRow = {
  id: string;
  name: string;
  form: string;
  dosage: string;
  barcode: string | null;
  source: DrugProductSource;
  owner_user_id: string | null;
  created_at: Date | string;
  updated_at: Date | string;
};

function rowToEntity(row: DrugProductRow): DrugProduct {
  return {
    id: row.id,
    name: row.name,
    form: row.form,
    dosage: row.dosage,
    barcode: row.barcode,
    source: row.source,
    ownerUserId: row.owner_user_id,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
    updatedAt: row.updated_at instanceof Date ? row.updated_at.toISOString() : row.updated_at,
  };
}

function normalizeSearch(value: string): string {
  return value.trim().toLocaleLowerCase("ru");
}

export async function searchDrugProducts(userId: string, search: string, limit = 20): Promise<DrugProduct[]> {
  const q = normalizeSearch(search);
  const result = await pool.query<DrugProductRow>(
    `SELECT * FROM drug_products
     WHERE (source = 'system' OR owner_user_id = $1)
       AND (
         $2 = ''
         OR lower(name) LIKE '%' || $2 || '%'
         OR lower(form) LIKE '%' || $2 || '%'
         OR lower(dosage) LIKE '%' || $2 || '%'
       )
     ORDER BY
       CASE WHEN source = 'system' THEN 0 ELSE 1 END,
       name ASC
     LIMIT $3`,
    [userId, q, limit],
  );
  return result.rows.map(rowToEntity);
}

export async function findDrugProductByBarcode(userId: string, barcode: string): Promise<DrugProduct | null> {
  const normalized = barcode.trim();
  if (!normalized) return null;

  const result = await pool.query<DrugProductRow>(
    `SELECT * FROM drug_products
     WHERE barcode = $1 AND (source = 'system' OR owner_user_id = $2)
     LIMIT 1`,
    [normalized, userId],
  );
  return result.rows[0] ? rowToEntity(result.rows[0]) : null;
}

export async function getDrugProductById(userId: string, id: string): Promise<DrugProduct | null> {
  const result = await pool.query<DrugProductRow>(
    `SELECT * FROM drug_products
     WHERE id = $1 AND (source = 'system' OR owner_user_id = $2)`,
    [id, userId],
  );
  return result.rows[0] ? rowToEntity(result.rows[0]) : null;
}

export async function createUserDrugProduct(
  userId: string,
  payload: { name: string; form: string; dosage: string; barcode?: string | null },
): Promise<DrugProduct> {
  const id = await findOrCreateUserDrugProduct(userId, {
    name: payload.name,
    form: payload.form,
    dosage: payload.dosage,
    barcode: payload.barcode ?? null,
  });
  const product = await getDrugProductById(userId, id);
  if (!product) throw new Error("Не удалось создать препарат в справочнике");
  return product;
}

export async function resolveDrugProductId(
  userId: string,
  input: {
    drugProductId?: string;
    name?: string;
    form?: string;
    dosage?: string;
    barcode?: string | null;
  },
): Promise<string> {
  if (input.drugProductId) {
    const existing = await getDrugProductById(userId, input.drugProductId);
    if (!existing) throw new Error("Препарат не найден в справочнике");
    return existing.id;
  }

  const name = input.name?.trim() ?? "";
  const form = input.form?.trim() ?? "";
  const dosage = input.dosage?.trim() ?? "";
  if (!name || !form || !dosage) {
    throw new Error("Укажите препарат из справочника или заполните название, форму и дозировку");
  }

  return findOrCreateUserDrugProduct(userId, {
    name,
    form,
    dosage,
    barcode: input.barcode ?? null,
  });
}

export async function listDistinctForms(userId: string, namePrefix = ""): Promise<string[]> {
  const prefix = normalizeSearch(namePrefix);
  const result = await pool.query<{ form: string }>(
    `SELECT DISTINCT form FROM drug_products
     WHERE (source = 'system' OR owner_user_id = $1)
       AND ($2 = '' OR lower(name) LIKE $2 || '%')
     ORDER BY form ASC`,
    [userId, prefix],
  );
  return result.rows.map((row) => row.form);
}

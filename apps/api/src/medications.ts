import { nanoid } from "nanoid";
import type {
  MedicationEntity,
  MedicationFilter,
  MedicationListItem,
  MedicationSortBy,
  MedicationStats,
  MedicationUpsertPayload,
  SortOrder,
} from "./types.js";
import { pool } from "./db.js";
import { resolveDrugProductId } from "./drug-products.js";

type MedicationRow = {
  id: string;
  user_id: string;
  drug_product_id: string;
  name: string;
  form: string;
  dosage: string;
  schedule: string;
  quantity: number;
  initial_quantity: number;
  expiry_date: Date | string;
  created_at: Date | string;
  updated_at: Date | string;
};

const MEDICATION_SELECT = `
  SELECT m.*, p.name, p.form, p.dosage
  FROM medications m
  INNER JOIN drug_products p ON p.id = m.drug_product_id
`;

function toIsoString(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : value;
}

function toDateString(value: Date | string): string {
  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }
  return value.slice(0, 10);
}

function rowToEntity(row: MedicationRow): MedicationEntity {
  return {
    id: row.id,
    userId: row.user_id,
    drugProductId: row.drug_product_id,
    name: row.name,
    form: row.form,
    dosage: row.dosage,
    schedule: row.schedule,
    quantity: row.quantity,
    initialQuantity: row.initial_quantity,
    expiryDate: toDateString(row.expiry_date),
    createdAt: toIsoString(row.created_at),
    updatedAt: toIsoString(row.updated_at),
  };
}

function toStartOfDayTimestamp(date: string): number {
  return new Date(`${date}T00:00:00`).getTime();
}

function normalizeSearchValue(value: string): string {
  return value.trim().toLocaleLowerCase("ru");
}

function getMedicationStatus(expiryDate: string, quantity: number): { status: MedicationFilter; daysLeft: number } {
  const now = new Date();
  const todayTs = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const expiryTs = toStartOfDayTimestamp(expiryDate);
  const daysLeft = Math.ceil((expiryTs - todayTs) / (24 * 60 * 60 * 1000));

  if (daysLeft < 0) return { status: "expired", daysLeft };
  if (daysLeft <= 30) return { status: "expiring", daysLeft };
  if (quantity <= 3) return { status: "low", daysLeft };
  return { status: "all", daysLeft };
}

export async function listMedications(userId: string, search: string, filter: MedicationFilter): Promise<MedicationListItem[]> {
  const normalizedSearch = normalizeSearchValue(search);
  const result = await pool.query<MedicationRow>(
    `${MEDICATION_SELECT} WHERE m.user_id = $1 ORDER BY m.created_at DESC`,
    [userId],
  );

  const items = result.rows
    .map((row) => {
      const entity = rowToEntity(row);
      const { status, daysLeft } = getMedicationStatus(entity.expiryDate, entity.quantity);
      return { ...entity, status, daysLeft };
    })
    .filter((item) => {
      if (!normalizedSearch) return true;
      const searchableValues = [item.name, item.form, item.dosage].map((value) => normalizeSearchValue(value));
      return searchableValues.some((value) => value.includes(normalizedSearch));
    });

  return filter === "all" ? items : items.filter((item) => item.status === filter);
}

export function sortMedications(items: MedicationListItem[], sortBy: MedicationSortBy, order: SortOrder): MedicationListItem[] {
  const direction = order === "asc" ? 1 : -1;
  return [...items].sort((a, b) => {
    if (sortBy === "name") return a.name.localeCompare(b.name, "ru") * direction;
    if (sortBy === "quantity") return (a.quantity - b.quantity) * direction;
    if (sortBy === "expiryDate") return (toStartOfDayTimestamp(a.expiryDate) - toStartOfDayTimestamp(b.expiryDate)) * direction;
    return (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()) * direction;
  });
}

export async function getMedicationStats(userId: string): Promise<MedicationStats> {
  const items = await listMedications(userId, "", "all");
  return {
    total: items.length,
    expiring: items.filter((item) => item.status === "expiring").length,
    expired: items.filter((item) => item.status === "expired").length,
  };
}

export async function createMedication(userId: string, payload: MedicationUpsertPayload): Promise<MedicationEntity> {
  const drugProductId = await resolveDrugProductId(userId, payload);
  const now = new Date().toISOString();
  const id = nanoid();

  await pool.query(
    `INSERT INTO medications (
      id, user_id, drug_product_id, schedule, quantity, initial_quantity,
      expiry_date, created_at, updated_at
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
    [
      id,
      userId,
      drugProductId,
      payload.schedule.trim(),
      payload.quantity,
      payload.initialQuantity,
      payload.expiryDate,
      now,
      now,
    ],
  );

  const created = await pool.query<MedicationRow>(`${MEDICATION_SELECT} WHERE m.id = $1 AND m.user_id = $2`, [id, userId]);
  return rowToEntity(created.rows[0]);
}

export async function updateMedication(userId: string, id: string, payload: MedicationUpsertPayload): Promise<MedicationEntity | null> {
  const existing = await pool.query("SELECT id FROM medications WHERE id = $1 AND user_id = $2", [id, userId]);
  if (!existing.rows[0]) return null;

  const drugProductId = await resolveDrugProductId(userId, payload);
  const updatedAt = new Date().toISOString();

  await pool.query(
    `UPDATE medications SET
      drug_product_id = $1, schedule = $2, quantity = $3,
      initial_quantity = $4, expiry_date = $5, updated_at = $6
    WHERE id = $7 AND user_id = $8`,
    [
      drugProductId,
      payload.schedule.trim(),
      payload.quantity,
      payload.initialQuantity,
      payload.expiryDate,
      updatedAt,
      id,
      userId,
    ],
  );

  const updated = await pool.query<MedicationRow>(`${MEDICATION_SELECT} WHERE m.id = $1 AND m.user_id = $2`, [id, userId]);
  return rowToEntity(updated.rows[0]);
}

export async function deleteMedication(userId: string, id: string): Promise<boolean> {
  const result = await pool.query("DELETE FROM medications WHERE id = $1 AND user_id = $2", [id, userId]);
  return (result.rowCount ?? 0) > 0;
}

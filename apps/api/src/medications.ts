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

type MedicationRow = {
  id: string;
  user_id: string;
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
    "SELECT * FROM medications WHERE user_id = $1 ORDER BY created_at DESC",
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
  const now = new Date().toISOString();
  const medication: MedicationEntity = {
    id: nanoid(),
    userId,
    name: payload.name.trim(),
    form: payload.form.trim(),
    dosage: payload.dosage.trim(),
    schedule: payload.schedule.trim(),
    quantity: payload.quantity,
    initialQuantity: payload.initialQuantity,
    expiryDate: payload.expiryDate,
    createdAt: now,
    updatedAt: now,
  };

  await pool.query(
    `INSERT INTO medications (
      id, user_id, name, form, dosage, schedule, quantity, initial_quantity,
      expiry_date, reminders_enabled, created_at, updated_at
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
    [
      medication.id,
      medication.userId,
      medication.name,
      medication.form,
      medication.dosage,
      medication.schedule,
      medication.quantity,
      medication.initialQuantity,
      medication.expiryDate,
      false,
      medication.createdAt,
      medication.updatedAt,
    ],
  );

  return medication;
}

export async function updateMedication(userId: string, id: string, payload: MedicationUpsertPayload): Promise<MedicationEntity | null> {
  const existing = await pool.query<MedicationRow>("SELECT * FROM medications WHERE id = $1 AND user_id = $2", [id, userId]);
  if (!existing.rows[0]) return null;

  const updatedAt = new Date().toISOString();
  await pool.query(
    `UPDATE medications SET
      name = $1, form = $2, dosage = $3, schedule = $4, quantity = $5,
      initial_quantity = $6, expiry_date = $7, reminders_enabled = $8, updated_at = $9
    WHERE id = $10 AND user_id = $11`,
    [
      payload.name.trim(),
      payload.form.trim(),
      payload.dosage.trim(),
      payload.schedule.trim(),
      payload.quantity,
      payload.initialQuantity,
      payload.expiryDate,
      false,
      updatedAt,
      id,
      userId,
    ],
  );

  const updated = await pool.query<MedicationRow>("SELECT * FROM medications WHERE id = $1 AND user_id = $2", [id, userId]);
  return rowToEntity(updated.rows[0]);
}

export async function deleteMedication(userId: string, id: string): Promise<boolean> {
  const result = await pool.query("DELETE FROM medications WHERE id = $1 AND user_id = $2", [id, userId]);
  return (result.rowCount ?? 0) > 0;
}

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
import { db } from "./db.js";

type MedicationRow = {
  id: string;
  user_id: string;
  name: string;
  form: string;
  dosage: string;
  schedule: string;
  quantity: number;
  initial_quantity: number;
  expiry_date: string;
  created_at: string;
  updated_at: string;
};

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
    expiryDate: row.expiry_date,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function toStartOfDayTimestamp(date: string): number {
  return new Date(`${date}T00:00:00`).getTime();
}

function normalizeSearchValue(value: string): string {
  return value.trim().toLocaleLowerCase("ru");
}

export function getMedicationStatus(expiryDate: string, quantity: number): { status: MedicationFilter; daysLeft: number } {
  const now = new Date();
  const todayTs = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const expiryTs = toStartOfDayTimestamp(expiryDate);
  const daysLeft = Math.ceil((expiryTs - todayTs) / (24 * 60 * 60 * 1000));

  if (daysLeft < 0) return { status: "expired", daysLeft };
  if (daysLeft <= 30) return { status: "expiring", daysLeft };
  if (quantity <= 3) return { status: "low", daysLeft };
  return { status: "all", daysLeft };
}

export function listMedications(userId: string, search: string, filter: MedicationFilter): MedicationListItem[] {
  const normalizedSearch = normalizeSearchValue(search);
  const rows = db.prepare("SELECT * FROM medications WHERE user_id = ? ORDER BY created_at DESC").all(userId) as MedicationRow[];

  const items = rows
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

  const filtered = filter === "all" ? items : items.filter((item) => item.status === filter);
  return filtered;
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

export function getMedicationStats(userId: string): MedicationStats {
  const items = listMedications(userId, "", "all");
  return {
    total: items.length,
    expiring: items.filter((item) => item.status === "expiring").length,
    expired: items.filter((item) => item.status === "expired").length,
  };
}

export function createMedication(userId: string, payload: MedicationUpsertPayload): MedicationEntity {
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

  db.prepare(
    "INSERT INTO medications (id, user_id, name, form, dosage, schedule, quantity, initial_quantity, expiry_date, reminders_enabled, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
  ).run(
    medication.id,
    medication.userId,
    medication.name,
    medication.form,
    medication.dosage,
    medication.schedule,
    medication.quantity,
    medication.initialQuantity,
    medication.expiryDate,
    0,
    medication.createdAt,
    medication.updatedAt,
  );

  return medication;
}

export function updateMedication(userId: string, id: string, payload: MedicationUpsertPayload): MedicationEntity | null {
  const existing = db
    .prepare("SELECT * FROM medications WHERE id = ? AND user_id = ?")
    .get(id, userId) as MedicationRow | undefined;
  if (!existing) return null;

  const updatedAt = new Date().toISOString();
  db.prepare(
    "UPDATE medications SET name = ?, form = ?, dosage = ?, schedule = ?, quantity = ?, initial_quantity = ?, expiry_date = ?, reminders_enabled = ?, updated_at = ? WHERE id = ? AND user_id = ?",
  ).run(
    payload.name.trim(),
    payload.form.trim(),
    payload.dosage.trim(),
    payload.schedule.trim(),
    payload.quantity,
    payload.initialQuantity,
    payload.expiryDate,
    0,
    updatedAt,
    id,
    userId,
  );

  const updated = db.prepare("SELECT * FROM medications WHERE id = ? AND user_id = ?").get(id, userId) as MedicationRow;
  return rowToEntity(updated);
}

export function deleteMedication(userId: string, id: string): boolean {
  const result = db.prepare("DELETE FROM medications WHERE id = ? AND user_id = ?").run(id, userId);
  return result.changes > 0;
}

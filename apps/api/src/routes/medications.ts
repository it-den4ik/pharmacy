import { Router } from "express";
import { z } from "zod";
import type { MedicationFilter, MedicationSortBy, SortOrder } from "../types.js";
import { createMedication, deleteMedication, getMedicationStats, listMedications, sortMedications, updateMedication } from "../medications.js";
import { getAuthorizedUserId } from "../request-auth.js";

const upsertMedicationSchema = z.object({
  drugProductId: z.string().min(1).optional(),
  name: z.string().min(2).optional(),
  form: z.string().min(2).optional(),
  dosage: z.string().min(1).optional(),
  barcode: z.string().trim().min(8).max(32).optional().nullable(),
  schedule: z.string().min(1),
  quantity: z.number().int().min(0),
  initialQuantity: z.number().int().min(1),
  expiryDate: z.string().date(),
});

const filterValues: MedicationFilter[] = ["all", "expiring", "expired", "low"];
const sortByValues: MedicationSortBy[] = ["name", "quantity", "expiryDate", "createdAt"];
const sortOrderValues: SortOrder[] = ["asc", "desc"];

export const medicationsRouter = Router();

medicationsRouter.get("/stats", async (req, res) => {
  const userId = getAuthorizedUserId(req, res);
  if (!userId) return;
  const stats = await getMedicationStats(userId);
  return res.json({ stats });
});

medicationsRouter.get("/", async (req, res) => {
  const userId = getAuthorizedUserId(req, res);
  if (!userId) return;

  const search = typeof req.query.search === "string" ? req.query.search : "";
  const queryFilter = typeof req.query.filter === "string" ? req.query.filter : "all";
  const filter = filterValues.includes(queryFilter as MedicationFilter) ? (queryFilter as MedicationFilter) : "all";
  const querySortBy = typeof req.query.sortBy === "string" ? req.query.sortBy : "createdAt";
  const queryOrder = typeof req.query.order === "string" ? req.query.order : "desc";
  const sortBy = sortByValues.includes(querySortBy as MedicationSortBy) ? (querySortBy as MedicationSortBy) : "createdAt";
  const order = sortOrderValues.includes(queryOrder as SortOrder) ? (queryOrder as SortOrder) : "desc";
  const pageRaw = Number(req.query.page ?? 1);
  const perPageRaw = Number(req.query.perPage ?? 10);
  const page = Number.isFinite(pageRaw) && pageRaw > 0 ? Math.floor(pageRaw) : 1;
  const perPage = Number.isFinite(perPageRaw) && perPageRaw > 0 ? Math.min(Math.floor(perPageRaw), 100) : 10;

  const sorted = sortMedications(await listMedications(userId, search, filter), sortBy, order);
  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * perPage;
  const items = sorted.slice(start, start + perPage);

  return res.json({
    items,
    meta: {
      total,
      page: safePage,
      perPage,
      totalPages,
    },
  });
});

medicationsRouter.post("/", async (req, res) => {
  const userId = getAuthorizedUserId(req, res);
  if (!userId) return;

  const parsed = upsertMedicationSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Невалидные данные лекарства" });
  }

  try {
    const medication = await createMedication(userId, parsed.data);
    return res.status(201).json({ medication });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Не удалось добавить лекарство";
    return res.status(400).json({ message });
  }
});

medicationsRouter.put("/:id", async (req, res) => {
  const userId = getAuthorizedUserId(req, res);
  if (!userId) return;

  const parsed = upsertMedicationSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Невалидные данные лекарства" });
  }

  try {
    const medication = await updateMedication(userId, req.params.id, parsed.data);
    if (!medication) {
      return res.status(404).json({ message: "Лекарство не найдено" });
    }
    return res.json({ medication });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Не удалось обновить лекарство";
    return res.status(400).json({ message });
  }
});

medicationsRouter.delete("/:id", async (req, res) => {
  const userId = getAuthorizedUserId(req, res);
  if (!userId) return;

  const deleted = await deleteMedication(userId, req.params.id);
  if (!deleted) {
    return res.status(404).json({ message: "Лекарство не найдено" });
  }
  return res.json({ success: true });
});

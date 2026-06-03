import { Router } from "express";
import { z } from "zod";
import {
  createUserDrugProduct,
  findDrugProductByBarcode,
  getDrugProductById,
  listDistinctForms,
  searchDrugProducts,
} from "../drug-products.js";
import { getAuthorizedUserId } from "../request-auth.js";

const createSchema = z.object({
  name: z.string().min(2),
  form: z.string().min(2),
  dosage: z.string().min(1),
  barcode: z.string().trim().min(8).max(32).optional().nullable(),
});

export const drugProductsRouter = Router();

drugProductsRouter.get("/", async (req, res) => {
  const userId = getAuthorizedUserId(req, res);
  if (!userId) return;

  const search = typeof req.query.search === "string" ? req.query.search : "";
  const barcode = typeof req.query.barcode === "string" ? req.query.barcode : "";

  if (barcode.trim()) {
    const product = await findDrugProductByBarcode(userId, barcode);
    return res.json({ items: product ? [product] : [] });
  }

  const items = await searchDrugProducts(userId, search);
  return res.json({ items });
});

drugProductsRouter.get("/forms", async (req, res) => {
  const userId = getAuthorizedUserId(req, res);
  if (!userId) return;

  const name = typeof req.query.name === "string" ? req.query.name : "";
  const forms = await listDistinctForms(userId, name);
  return res.json({ forms });
});

drugProductsRouter.get("/:id", async (req, res) => {
  const userId = getAuthorizedUserId(req, res);
  if (!userId) return;

  const product = await getDrugProductById(userId, req.params.id);
  if (!product) {
    return res.status(404).json({ message: "Препарат не найден" });
  }
  return res.json({ product });
});

drugProductsRouter.post("/", async (req, res) => {
  const userId = getAuthorizedUserId(req, res);
  if (!userId) return;

  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Невалидные данные препарата" });
  }

  const product = await createUserDrugProduct(userId, parsed.data);
  return res.status(201).json({ product });
});

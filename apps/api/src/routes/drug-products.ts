import { Router } from "express";
import { findDrugProductByBarcode, listDistinctForms, searchDrugProducts } from "../drug-products.js";
import { getAuthorizedUserId } from "../request-auth.js";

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

import type { DrugProduct, DrugProductFormsResponse, DrugProductListResponse } from "@/types";
import { request } from "./http";

export function searchDrugProducts(search: string) {
  return request<DrugProductListResponse>("/drug-products", {
    params: { search: search.trim() || undefined },
  });
}

export function findDrugProductByBarcode(barcode: string) {
  return request<DrugProductListResponse>("/drug-products", {
    params: { barcode: barcode.trim() },
  });
}

export function getDrugProductForms(name: string) {
  return request<DrugProductFormsResponse>("/drug-products/forms", {
    params: { name: name.trim() || undefined },
  });
}

export function createDrugProduct(payload: {
  name: string;
  form: string;
  dosage: string;
  barcode?: string | null;
}) {
  return request<{ product: DrugProduct }>("/drug-products", {
    method: "POST",
    body: payload,
  });
}

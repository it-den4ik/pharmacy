import type {
  MedicationEntity,
  MedicationFilter,
  MedicationListResponse,
  MedicationSortBy,
  MedicationStatsResponse,
  MedicationUpsertPayload,
  SortOrder,
} from "@/types";
import { request } from "./http";

export function getMedications(
  search: string,
  filter: MedicationFilter,
  sortBy: MedicationSortBy,
  order: SortOrder,
  page: number,
  perPage: number,
) {
  return request<MedicationListResponse>("/medications", {
    params: {
      search: search.trim() || undefined,
      filter: filter !== "all" ? filter : undefined,
      sortBy,
      order,
      page,
      perPage,
    },
  });
}

export function getMedicationStats() {
  return request<MedicationStatsResponse>("/medications/stats");
}

export function createMedication(payload: MedicationUpsertPayload) {
  return request<{ medication: MedicationEntity }>("/medications", {
    method: "POST",
    body: payload,
  });
}

export function updateMedication(id: string, payload: MedicationUpsertPayload) {
  return request<{ medication: MedicationEntity }>(`/medications/${id}`, {
    method: "PUT",
    body: payload,
  });
}

export function deleteMedication(id: string) {
  return request<{ success: true }>(`/medications/${id}`, {
    method: "DELETE",
  });
}

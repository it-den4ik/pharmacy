import type { MedicationListItem } from "@/types";

export function formatMedicationStatus(item: MedicationListItem): string {
  if (item.status === "expired") return "просрочен";
  if (item.status === "expiring") return `осталось ${item.daysLeft} дн`;
  return `осталось ${item.daysLeft} дн`;
}

export function medicationStatusClass(item: MedicationListItem): string {
  if (item.status === "expired") return "text-red-600";
  if (item.status === "expiring") return "text-amber-600";
  return "text-emerald-600";
}

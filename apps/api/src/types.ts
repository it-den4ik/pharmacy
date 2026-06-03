export type UserEntity = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: string;
  updatedAt: string;
};

export type UserPublic = Omit<UserEntity, "passwordHash">;

export type DrugProductSource = "system" | "user";

export type DrugProduct = {
  id: string;
  name: string;
  form: string;
  dosage: string;
  barcode: string | null;
  source: DrugProductSource;
  ownerUserId: string | null;
  createdAt: string;
  updatedAt: string;
};

export type MedicationEntity = {
  id: string;
  userId: string;
  drugProductId: string;
  name: string;
  form: string;
  dosage: string;
  schedule: string;
  quantity: number;
  initialQuantity: number;
  expiryDate: string;
  createdAt: string;
  updatedAt: string;
};

export type MedicationFilter = "all" | "expiring" | "expired" | "low";
export type MedicationSortBy = "name" | "quantity" | "expiryDate" | "createdAt";
export type SortOrder = "asc" | "desc";

export type MedicationListItem = MedicationEntity & {
  status: MedicationFilter;
  daysLeft: number;
};

export type MedicationUpsertPayload = {
  drugProductId?: string;
  name?: string;
  form?: string;
  dosage?: string;
  barcode?: string | null;
  schedule: string;
  quantity: number;
  initialQuantity: number;
  expiryDate: string;
};

export type MedicationStats = {
  total: number;
  expiring: number;
  expired: number;
};

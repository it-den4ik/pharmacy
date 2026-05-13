export type UserEntity = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: string;
  updatedAt: string;
};

export type UserPublic = Omit<UserEntity, "passwordHash">;

export type RegisterPayload = {
  name: string;
  email: string;
  password: string;
};

export type LoginPayload = {
  email: string;
  password: string;
};

export type AuthResponse = {
  user: UserPublic;
};

export type MedicationEntity = {
  id: string;
  userId: string;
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
  name: string;
  form: string;
  dosage: string;
  schedule: string;
  quantity: number;
  initialQuantity: number;
  expiryDate: string;
};

export type MedicationListResponse = {
  items: MedicationListItem[];
  meta: {
    total: number;
    page: number;
    perPage: number;
    totalPages: number;
  };
};

export type MedicationStats = {
  total: number;
  expiring: number;
  expired: number;
};

export type MedicationStatsResponse = {
  stats: MedicationStats;
};

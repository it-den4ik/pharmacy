import { ref } from "vue";
import { defineStore } from "pinia";
import type {
  MedicationFilter,
  MedicationListItem,
  MedicationSortBy,
  MedicationStats,
  MedicationUpsertPayload,
  SortOrder,
} from "@/types";
import * as medicationsApi from "@/api/medications";

export const useMedicationsStore = defineStore("medications", () => {
  const items = ref<MedicationListItem[]>([]);
  const loading = ref(false);
  const statsLoading = ref(false);
  const search = ref("");
  const filter = ref<MedicationFilter>("all");
  const sortBy = ref<MedicationSortBy>("createdAt");
  const order = ref<SortOrder>("desc");
  const page = ref(1);
  const perPage = ref(10);
  const total = ref(0);
  const totalPages = ref(1);
  const stats = ref<MedicationStats>({
    total: 0,
    expiring: 0,
    expired: 0,
  });

  async function fetchItems() {
    loading.value = true;
    try {
      const response = await medicationsApi.getMedications(
        search.value,
        filter.value,
        sortBy.value,
        order.value,
        page.value,
        perPage.value,
      );
      items.value = response.items;
      total.value = response.meta.total;
      page.value = response.meta.page;
      perPage.value = response.meta.perPage;
      totalPages.value = response.meta.totalPages;
    } finally {
      loading.value = false;
    }
  }

  async function fetchStats() {
    statsLoading.value = true;
    try {
      const response = await medicationsApi.getMedicationStats();
      stats.value = response.stats;
    } finally {
      statsLoading.value = false;
    }
  }

  async function createItem(payload: MedicationUpsertPayload) {
    await medicationsApi.createMedication(payload);
    await Promise.all([fetchItems(), fetchStats()]);
  }

  async function updateItem(id: string, payload: MedicationUpsertPayload) {
    await medicationsApi.updateMedication(id, payload);
    await Promise.all([fetchItems(), fetchStats()]);
  }

  async function deleteItem(id: string) {
    await medicationsApi.deleteMedication(id);
    if (items.value.length === 1 && page.value > 1) {
      page.value -= 1;
    }
    await Promise.all([fetchItems(), fetchStats()]);
  }

  function setSort(nextSortBy: MedicationSortBy) {
    if (sortBy.value === nextSortBy) {
      order.value = order.value === "asc" ? "desc" : "asc";
      return;
    }
    sortBy.value = nextSortBy;
    order.value = nextSortBy === "name" ? "asc" : "desc";
  }

  function setPage(nextPage: number) {
    page.value = Math.max(1, Math.min(nextPage, totalPages.value));
  }

  function setPerPage(nextPerPage: number) {
    perPage.value = Math.max(1, nextPerPage);
    page.value = 1;
  }

  function resetPagination() {
    page.value = 1;
  }

  return {
    items,
    loading,
    statsLoading,
    search,
    filter,
    sortBy,
    order,
    page,
    perPage,
    total,
    totalPages,
    stats,
    fetchItems,
    fetchStats,
    createItem,
    updateItem,
    deleteItem,
    setSort,
    setPage,
    setPerPage,
    resetPagination,
  };
});

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from "vue";
import {
  mdiAlertCircleOutline,
  mdiCalendarClockOutline,
  mdiCalendarBlank,
} from "@mdi/js";
import type { MedicationFilter, MedicationListItem, MedicationSortBy, MedicationUpsertPayload } from "@/types";
import { SkeletonLoader, UiCard } from "@/components/ui";
import { useIsMobile } from "@/composables/useIsMobile";
import { useMedicationsStore } from "@/stores/medications";
import AppIcon from "@/components/AppIcon.vue";
import MedicationsFilters from "@/components/medications/MedicationsFilters.vue";
import MedicationsTable from "@/components/medications/MedicationsTable.vue";
import MedicationFormModal from "@/components/medications/MedicationFormModal.vue";
import MedicationsFiltersMobile from "@/components/medications/mobile/MedicationsFiltersMobile.vue";
import MedicationsStatsMobile from "@/components/medications/mobile/MedicationsStatsMobile.vue";
import MedicationsTableMobile from "@/components/medications/mobile/MedicationsTableMobile.vue";
import MedicationFormModalMobile from "@/components/medications/mobile/MedicationFormModalMobile.vue";

type MedicationFormState = {
  id?: string;
  drugProductId: string | null;
  name: string;
  form: string;
  dosage: string;
  schedule: string;
  quantity: number;
  initialQuantity: number;
  expiryDate: string;
};

const isMobile = useIsMobile();
const medicationsStore = useMedicationsStore();
const filterOptions = [
  { value: "all", label: "Все" },
  { value: "expiring", label: "Скоро заканчивается срок" },
  { value: "expired", label: "Просрочено" },
  { value: "low", label: "Заканчивается запас" },
];
const sortOptions = [
  { value: "name-asc", label: "Название: A-Я" },
  { value: "name-desc", label: "Название: Я-A" },
  { value: "expiryDate-asc", label: "Срок: ранние" },
  { value: "expiryDate-desc", label: "Срок: поздние" },
  { value: "quantity-desc", label: "Остаток: больше" },
  { value: "quantity-asc", label: "Остаток: меньше" },
  { value: "createdAt-desc", label: "Сначала новые" },
];
const perPageOptions = [
  { value: "5", label: "5" },
  { value: "10", label: "10" },
  { value: "20", label: "20" },
  { value: "50", label: "50" },
];
const sortSelectValue = computed({
  get() {
    const suffix = medicationsStore.order === "asc" ? "asc" : "desc";
    if (medicationsStore.sortBy === "name") return `name-${suffix}`;
    if (medicationsStore.sortBy === "quantity") return `quantity-${suffix}`;
    if (medicationsStore.sortBy === "expiryDate") return `expiryDate-${suffix}`;
    return "createdAt-desc";
  },
  set(value: string) {
    const [field, dir] = value.split("-");
    const sortBy = (field as MedicationSortBy) ?? "createdAt";
    medicationsStore.sortBy = sortBy;
    medicationsStore.order = dir === "asc" ? "asc" : "desc";
  },
});
const perPageSelectValue = computed({
  get() {
    return String(medicationsStore.perPage);
  },
  set(value: string) {
    medicationsStore.setPerPage(Number(value));
  },
});
const pageStart = computed(() => {
  if (medicationsStore.total === 0) return 0;
  return (medicationsStore.page - 1) * medicationsStore.perPage + 1;
});
const pageEnd = computed(() => {
  if (medicationsStore.total === 0) return 0;
  return Math.min(medicationsStore.page * medicationsStore.perPage, medicationsStore.total);
});

const showModal = ref(false);
const editId = ref<string | null>(null);
const formError = ref("");

const form = reactive<MedicationFormState>({
  drugProductId: null,
  name: "",
  form: "",
  dosage: "",
  schedule: "",
  quantity: 0,
  initialQuantity: 1,
  expiryDate: new Date().toISOString().slice(0, 10),
});

function resetForm() {
  form.drugProductId = null;
  form.name = "";
  form.form = "";
  form.dosage = "";
  form.schedule = "";
  form.quantity = 0;
  form.initialQuantity = 1;
  form.expiryDate = new Date().toISOString().slice(0, 10);
  editId.value = null;
  formError.value = "";
}

function openCreateModal() {
  resetForm();
  showModal.value = true;
}

function openEditModal(item: MedicationListItem) {
  form.drugProductId = item.drugProductId;
  form.name = item.name;
  form.form = item.form;
  form.dosage = item.dosage;
  form.schedule = item.schedule;
  form.quantity = item.quantity;
  form.initialQuantity = item.initialQuantity;
  form.expiryDate = item.expiryDate;
  editId.value = item.id;
  formError.value = "";
  showModal.value = true;
}

async function handleDelete(item: MedicationListItem) {
  try {
    await medicationsStore.deleteItem(item.id);
  } catch (error) {
    formError.value = error instanceof Error ? error.message : "Не удалось удалить лекарство";
  }
}

async function submitForm() {
  formError.value = "";
  if (!form.name.trim() || !form.form.trim() || !form.dosage.trim() || !form.schedule.trim()) {
    formError.value = "Заполните обязательные поля.";
    return;
  }
  const initialQuantity = Number(form.initialQuantity);
  const quantity = Number(form.quantity);
  if (!Number.isFinite(initialQuantity) || !Number.isFinite(quantity) || initialQuantity <= 0 || quantity < 0) {
    formError.value = "Количество указано некорректно.";
    return;
  }
  if (quantity > initialQuantity) {
    formError.value = "Текущее количество не может быть больше количества в упаковке.";
    return;
  }

  const payload: MedicationUpsertPayload = {
    drugProductId: form.drugProductId ?? undefined,
    name: form.name,
    form: form.form,
    dosage: form.dosage,
    schedule: form.schedule,
    quantity,
    initialQuantity,
    expiryDate: form.expiryDate,
  };

  try {
    if (editId.value) {
      await medicationsStore.updateItem(editId.value, payload);
    } else {
      await medicationsStore.createItem(payload);
    }
    showModal.value = false;
    resetForm();
  } catch (error) {
    formError.value = error instanceof Error ? error.message : "Не удалось сохранить лекарство";
  }
}

const tableProps = computed(() => ({
  items: medicationsStore.items,
  loading: medicationsStore.loading,
  page: medicationsStore.page,
  totalPages: medicationsStore.totalPages,
  total: medicationsStore.total,
  pageStart: pageStart.value,
  pageEnd: pageEnd.value,
  perPageValue: perPageSelectValue.value,
  perPageOptions,
}));

const filtersProps = computed(() => ({
  search: medicationsStore.search,
  filter: medicationsStore.filter,
  sortValue: sortSelectValue.value,
  filterOptions,
  sortOptions,
}));

const modalProps = computed(() => ({
  open: showModal.value,
  isEdit: Boolean(editId.value),
  drugProductId: form.drugProductId,
  name: form.name,
  formValue: form.form,
  dosage: form.dosage,
  schedule: form.schedule,
  initialQuantity: form.initialQuantity,
  quantity: form.quantity,
  expiryDate: form.expiryDate,
  errorMessage: formError.value,
}));

watch(
  () => [
    medicationsStore.search,
    medicationsStore.filter,
    medicationsStore.sortBy,
    medicationsStore.order,
    medicationsStore.page,
    medicationsStore.perPage,
  ],
  () => {
    medicationsStore.fetchItems();
  },
);

onMounted(() => {
  medicationsStore.fetchItems();
  medicationsStore.fetchStats();
});
</script>

<template>
  <section class="space-y-3">
    <template v-if="isMobile">
      <div class="space-y-3">
        <div>
          <h1 class="text-2xl font-bold leading-tight text-slate-900">Мои лекарства</h1>
          <p class="mt-1 text-sm text-slate-500">Ваш личный список лекарств с дозировкой, схемой приема и сроками годности.</p>
        </div>
        <MedicationsFiltersMobile
          v-bind="filtersProps"
          @update:search="medicationsStore.search = $event"
          @update:filter="medicationsStore.filter = $event as MedicationFilter"
          @update:sort-value="sortSelectValue = $event"
          @create="openCreateModal"
        />
      </div>

      <MedicationsStatsMobile
        :total="medicationsStore.stats.total"
        :expiring="medicationsStore.stats.expiring"
        :expired="medicationsStore.stats.expired"
        :loading="medicationsStore.statsLoading"
      />

      <MedicationsTableMobile
        v-bind="tableProps"
        @edit="openEditModal"
        @delete="handleDelete"
        @update:per-page-value="perPageSelectValue = $event"
        @prev-page="medicationsStore.setPage(medicationsStore.page - 1)"
        @next-page="medicationsStore.setPage(medicationsStore.page + 1)"
      />
    </template>

    <template v-else>
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 class="text-4xl font-bold leading-none text-slate-900">Мои лекарства</h1>
          <p class="mt-1 text-sm text-slate-500">Ваш личный список лекарств с дозировкой, схемой приема и сроками годности.</p>
        </div>
        <MedicationsFilters
          v-bind="filtersProps"
          @update:search="medicationsStore.search = $event"
          @update:filter="medicationsStore.filter = $event as MedicationFilter"
          @update:sort-value="sortSelectValue = $event"
          @create="openCreateModal"
        />
      </div>

      <div class="grid gap-3 md:grid-cols-3">
        <UiCard class="flex items-start gap-4 rounded-xl p-3.5">
          <div class="mb-2 inline-flex rounded-lg bg-emerald-50 p-2 text-emerald-600">
            <AppIcon :path="mdiCalendarBlank" />
          </div>
          <div class="flex flex-col justify-center gap-2">
            <p class="text-xs text-slate-500">Всего лекарств</p>
            <SkeletonLoader v-if="medicationsStore.statsLoading" class="h-8 w-14" />
            <p v-else class="text-2xl font-black leading-none">{{ medicationsStore.stats.total }}</p>
            <p class="text-xs text-slate-500">в списке</p>
          </div>
        </UiCard>
        <UiCard class="flex items-start gap-4 rounded-xl p-3.5">
          <div class="mb-2 inline-flex rounded-lg bg-amber-50 p-2 text-amber-600">
            <AppIcon :path="mdiCalendarClockOutline" />
          </div>
          <div class="flex flex-col justify-center gap-2">
            <p class="text-xs text-slate-500">Срок заканчивается</p>
            <SkeletonLoader v-if="medicationsStore.statsLoading" class="h-8 w-14" />
            <p v-else class="text-2xl font-black leading-none">{{ medicationsStore.stats.expiring }}</p>
            <p class="text-xs text-slate-500">в течении 30 дней</p>
          </div>
        </UiCard>
        <UiCard class="flex items-start gap-4 rounded-xl p-3.5">
          <div class="mb-2 inline-flex rounded-lg bg-rose-50 p-2 text-rose-600">
            <AppIcon :path="mdiAlertCircleOutline" />
          </div>
          <div class="flex flex-col justify-center gap-2">
            <p class="text-xs text-slate-500">Просрочено</p>
            <SkeletonLoader v-if="medicationsStore.statsLoading" class="h-8 w-14" />
            <p v-else class="text-2xl font-black leading-none">{{ medicationsStore.stats.expired }}</p>
            <p class="text-xs text-slate-500">нужно проверить</p>
          </div>
        </UiCard>
      </div>

      <MedicationsTable
        v-bind="tableProps"
        @edit="openEditModal"
        @delete="handleDelete"
        @update:per-page-value="perPageSelectValue = $event"
        @prev-page="medicationsStore.setPage(medicationsStore.page - 1)"
        @next-page="medicationsStore.setPage(medicationsStore.page + 1)"
      />
    </template>
  </section>

  <MedicationFormModalMobile
    v-if="isMobile"
    v-bind="modalProps"
    @close="showModal = false"
    @submit="submitForm"
    @update:drug-product-id="form.drugProductId = $event"
    @update:name="form.name = $event"
    @update:form-value="form.form = $event"
    @update:dosage="form.dosage = $event"
    @update:schedule="form.schedule = $event"
    @update:initial-quantity="form.initialQuantity = $event"
    @update:quantity="form.quantity = $event"
    @update:expiry-date="form.expiryDate = $event"
  />
  <MedicationFormModal
    v-else
    v-bind="modalProps"
    @close="showModal = false"
    @submit="submitForm"
    @update:drug-product-id="form.drugProductId = $event"
    @update:name="form.name = $event"
    @update:form-value="form.form = $event"
    @update:dosage="form.dosage = $event"
    @update:schedule="form.schedule = $event"
    @update:initial-quantity="form.initialQuantity = $event"
    @update:quantity="form.quantity = $event"
    @update:expiry-date="form.expiryDate = $event"
  />
</template>

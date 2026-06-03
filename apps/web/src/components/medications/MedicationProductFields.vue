<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { mdiBarcodeScan, mdiMagnify } from "@mdi/js";
import type { DrugProduct } from "@/types";
import * as drugProductsApi from "@/api/drug-products";
import AppIcon from "@/components/AppIcon.vue";
import { UiButton, UiInput, UiSelect } from "@/components/ui";
import BarcodeScannerModal from "@/components/medications/BarcodeScannerModal.vue";

const props = defineProps<{
  drugProductId: string | null;
  name: string;
  formValue: string;
  dosage: string;
}>();

const emit = defineEmits<{
  "update:drugProductId": [value: string | null];
  "update:name": [value: string];
  "update:formValue": [value: string];
  "update:dosage": [value: string];
}>();

const DEFAULT_FORMS = [
  "Таблетки",
  "Капсулы",
  "Сироп",
  "Капли",
  "Раствор",
  "Суспензия",
  "Порошок",
  "Спрей",
  "Мазь",
  "Крем",
  "Гель",
  "Свечи",
  "Ампулы",
  "Пластырь",
  "Ингалятор",
];

const SEARCH_DEBOUNCE_MS = 450;
const SEARCH_MIN_LENGTH = 2;

const searchQuery = ref("");
const suggestions = ref<DrugProduct[]>([]);
const suggestionsOpen = ref(false);
const catalogForms = ref<string[]>([]);
const searchLoading = ref(false);
const showScanner = ref(false);
const lookupError = ref("");
/** Блокирует «проклик» в селект формы после выбора из справочника (iOS) */
const lockFormSelect = ref(false);

let searchTimer: ReturnType<typeof setTimeout> | null = null;
let formsTimer: ReturnType<typeof setTimeout> | null = null;
let searchRequestId = 0;

const formOptions = computed(() => {
  const fromCatalog = catalogForms.value.map((form) => ({ value: form, label: form }));
  const merged = new Map<string, { value: string; label: string }>();
  for (const option of [...fromCatalog, ...DEFAULT_FORMS.map((f) => ({ value: f, label: f }))]) {
    merged.set(option.value, option);
  }
  if (props.formValue && !merged.has(props.formValue)) {
    merged.set(props.formValue, { value: props.formValue, label: props.formValue });
  }
  return [...merged.values()];
});

const catalogLinked = computed(
  () => Boolean(props.drugProductId && props.name.trim() && props.formValue.trim() && props.dosage.trim()),
);

/** true после завершённого поиска с пустым ответом (не путать с закрытым списком подсказок) */
const searchHadNoResults = ref(false);

const showNotFoundHint = computed(
  () =>
    !catalogLinked.value &&
    !searchLoading.value &&
    searchQuery.value.trim().length >= SEARCH_MIN_LENGTH &&
    !suggestionsOpen.value &&
    suggestions.value.length === 0 &&
    searchHadNoResults.value,
);

function applyProduct(product: DrugProduct) {
  if (searchTimer) clearTimeout(searchTimer);
  if (formsTimer) clearTimeout(formsTimer);
  searchRequestId += 1;
  searchLoading.value = false;

  emit("update:drugProductId", product.id);
  emit("update:name", product.name);
  emit("update:formValue", product.form);
  emit("update:dosage", product.dosage);
  searchQuery.value = product.name;
  suggestions.value = [];
  suggestionsOpen.value = false;
  searchHadNoResults.value = false;
  lookupError.value = "";
  void loadForms(product.name);
}

function selectFromCatalog(product: DrugProduct) {
  if (document.activeElement instanceof HTMLElement) {
    document.activeElement.blur();
  }
  lockFormSelect.value = true;
  applyProduct(product);
  window.setTimeout(() => {
    lockFormSelect.value = false;
  }, 500);
}

function unlinkCatalog() {
  if (props.drugProductId) {
    emit("update:drugProductId", null);
  }
}

async function loadSuggestions(query: string) {
  const trimmed = query.trim();
  if (trimmed.length < SEARCH_MIN_LENGTH) {
    suggestions.value = [];
    suggestionsOpen.value = false;
    searchHadNoResults.value = false;
    searchLoading.value = false;
    return;
  }

  const requestId = ++searchRequestId;
  searchLoading.value = true;
  try {
    const { items } = await drugProductsApi.searchDrugProducts(trimmed);
    if (requestId !== searchRequestId) return;
    suggestions.value = items;
    suggestionsOpen.value = items.length > 0;
    searchHadNoResults.value = items.length === 0;
  } finally {
    if (requestId === searchRequestId) {
      searchLoading.value = false;
    }
  }
}

function scheduleSearch(query: string) {
  if (searchTimer) clearTimeout(searchTimer);
  const trimmed = query.trim();
  if (trimmed.length < SEARCH_MIN_LENGTH) {
    searchRequestId += 1;
    suggestions.value = [];
    suggestionsOpen.value = false;
    searchHadNoResults.value = false;
    searchLoading.value = false;
    return;
  }
  searchTimer = setTimeout(() => {
    void loadSuggestions(trimmed);
  }, SEARCH_DEBOUNCE_MS);
}

async function loadForms(name: string) {
  try {
    const { forms } = await drugProductsApi.getDrugProductForms(name);
    catalogForms.value = forms;
  } catch {
    catalogForms.value = [];
  }
}

function scheduleFormsLoad(name: string) {
  if (formsTimer) clearTimeout(formsTimer);
  formsTimer = setTimeout(() => {
    void loadForms(name);
  }, SEARCH_DEBOUNCE_MS);
}

watch(
  () => props.name,
  (value) => {
    if (searchQuery.value !== value) {
      searchQuery.value = value;
    }
    scheduleFormsLoad(value);
  },
  { immediate: true },
);

function onNameInput(value: string | number) {
  const next = String(value);
  searchQuery.value = next;
  emit("update:name", next);
  unlinkCatalog();
  searchHadNoResults.value = false;
  scheduleSearch(next);
  scheduleFormsLoad(next);
}

function onFormChange(value: string) {
  unlinkCatalog();
  emit("update:formValue", value);
}

function onDosageInput(value: string | number) {
  unlinkCatalog();
  emit("update:dosage", String(value));
}

function onSearchFocus() {
  if (suggestions.value.length) {
    suggestionsOpen.value = true;
  }
}

function onSearchBlur() {
  window.setTimeout(() => {
    suggestionsOpen.value = false;
  }, 150);
}

async function handleBarcodeScanned(barcode: string) {
  showScanner.value = false;
  lookupError.value = "";
  try {
    const { items } = await drugProductsApi.findDrugProductByBarcode(barcode);
    if (!items.length) {
      lookupError.value = "Препарат с таким штрихкодом не найден. Заполните поля вручную.";
      return;
    }
    selectFromCatalog(items[0]);
  } catch {
    lookupError.value = "Не удалось найти препарат по штрихкоду.";
  }
}
</script>

<template>
  <div class="grid gap-4 md:col-span-2 md:grid-cols-2">
    <div class="md:col-span-2 space-y-2" data-product-search>
      <div class="flex items-center justify-between gap-2">
        <span class="text-sm font-medium text-slate-700">Название препарата <span class="text-rose-600">*</span></span>
        <UiButton type="button" variant="secondary" class="gap-1.5 text-sm" @click="showScanner = true">
          <AppIcon :path="mdiBarcodeScan" :size="16" />
          Сканировать
        </UiButton>
      </div>

      <div class="relative z-20">
        <UiInput
          :model-value="searchQuery"
          label="Название препарата"
          :hide-label="true"
          placeholder="Начните вводить название..."
          :leading-icon-path="mdiMagnify"
          @update:model-value="onNameInput"
          @focus="onSearchFocus"
          @blur="onSearchBlur"
        />

        <ul
          v-if="suggestionsOpen && suggestions.length"
          class="absolute left-0 right-0 top-full z-[60] mt-1 max-h-[min(16rem,40dvh)] overflow-y-auto overscroll-contain rounded-xl border border-slate-200 bg-white py-1 shadow-lg ring-1 ring-slate-900/5"
          role="listbox"
        >
          <li v-for="item in suggestions" :key="item.id" role="option">
            <button
              type="button"
              class="flex w-full flex-col items-start gap-0.5 px-3 py-2.5 text-left text-sm hover:bg-slate-50 active:bg-slate-100"
              @pointerdown.prevent="selectFromCatalog(item)"
              @touchend.prevent.stop
              @click.prevent
            >
              <span class="font-medium text-slate-900">{{ item.name }}</span>
              <span class="text-slate-500">{{ item.form }} · {{ item.dosage }}</span>
            </button>
          </li>
        </ul>
      </div>

      <div class="min-h-5 space-y-1">
        <p v-if="catalogLinked" class="text-xs font-medium text-emerald-600">Выбрано из справочника</p>
        <p v-else-if="searchLoading" class="text-xs text-slate-400">Поиск...</p>
        <p v-else-if="showNotFoundHint" class="text-xs text-slate-400">
          Не найдено — укажите форму и дозировку вручную.
        </p>
        <p v-if="lookupError" class="text-sm text-amber-700">{{ lookupError }}</p>
      </div>
    </div>

    <label class="grid gap-1.5">
      <span class="text-sm font-medium text-slate-700">Форма выпуска <span class="text-rose-600">*</span></span>
      <UiSelect
        :model-value="props.formValue"
        :options="formOptions"
        :disabled="lockFormSelect"
        placeholder="Выберите форму"
        @update:model-value="onFormChange"
      />
    </label>

    <label class="grid gap-1.5">
      <span class="text-sm font-medium text-slate-700">Дозировка <span class="text-rose-600">*</span></span>
      <UiInput
        :model-value="props.dosage"
        label="Дозировка"
        :hide-label="true"
        placeholder="Например: 200 мг"
        @update:model-value="onDosageInput"
      />
    </label>
  </div>

  <BarcodeScannerModal :open="showScanner" @close="showScanner = false" @scanned="handleBarcodeScanned" />
</template>

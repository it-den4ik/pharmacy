<script setup lang="ts">
import { mdiDeleteOutline, mdiDotsVertical, mdiPencilOutline } from "@mdi/js";
import { DropdownMenuContent, DropdownMenuItem, DropdownMenuPortal, DropdownMenuRoot, DropdownMenuTrigger } from "reka-ui";
import type { MedicationListItem } from "@/types";
import { formatMedicationStatus, medicationStatusClass } from "@/lib/medication-display";
import AppIcon from "@/components/AppIcon.vue";
import MedicationsPagination from "@/components/medications/MedicationsPagination.vue";
import { UiButton, UiCard } from "@/components/ui";

type SelectOption = {
  value: string;
  label: string;
};

const props = defineProps<{
  items: MedicationListItem[];
  loading: boolean;
  page: number;
  totalPages: number;
  total: number;
  pageStart: number;
  pageEnd: number;
  perPageValue: string;
  perPageOptions: SelectOption[];
}>();

const emit = defineEmits<{
  edit: [item: MedicationListItem];
  delete: [item: MedicationListItem];
  prevPage: [];
  nextPage: [];
  "update:perPageValue": [value: string];
}>();

</script>

<template>
  <UiCard class="overflow-hidden rounded-xl p-0">
    <div v-if="props.items.length" class="divide-y divide-slate-100">
      <article
        v-for="item in props.items"
        :key="item.id"
        class="p-4 active:bg-slate-50/60"
        @click="emit('edit', item)"
      >
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0 flex-1">
            <p class="truncate font-semibold text-slate-900">{{ item.name }}</p>
            <p class="mt-0.5 text-sm text-slate-500">{{ item.form }} · {{ item.dosage }}</p>
          </div>
          <div class="flex shrink-0 items-center gap-1" @click.stop>
            <UiButton
              variant="secondary"
              class="grid h-9 w-9 place-items-center rounded-md px-0 text-slate-500"
              @click="emit('edit', item)"
            >
              <AppIcon :path="mdiPencilOutline" :size="16" />
            </UiButton>
            <DropdownMenuRoot>
              <DropdownMenuTrigger
                class="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-500 transition-colors hover:bg-slate-50"
              >
                <AppIcon :path="mdiDotsVertical" :size="16" />
              </DropdownMenuTrigger>
              <DropdownMenuPortal>
                <DropdownMenuContent
                  class="z-50 min-w-[160px] rounded-lg border border-slate-200 bg-white p-1 shadow-lg"
                  :side-offset="6"
                  align="end"
                >
                  <DropdownMenuItem
                    class="flex cursor-pointer select-none items-center gap-2 rounded-md px-3 py-2 text-sm text-rose-600 outline-none data-[highlighted]:bg-rose-50"
                    @select="emit('delete', item)"
                  >
                    <AppIcon :path="mdiDeleteOutline" :size="16" />
                    Удалить
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenuPortal>
            </DropdownMenuRoot>
          </div>
        </div>
        <p class="mt-2 text-sm text-slate-600">{{ item.schedule }}</p>
        <div class="mt-3 flex items-end justify-between gap-3">
          <div>
            <p class="text-xs text-slate-400">Остаток</p>
            <p class="text-sm font-medium text-slate-800">{{ item.quantity }} из {{ item.initialQuantity }}</p>
          </div>
          <div class="text-right">
            <p class="text-xs text-slate-400">Срок годности</p>
            <p class="text-sm font-medium text-slate-800">{{ item.expiryDate }}</p>
            <p class="text-xs font-semibold" :class="medicationStatusClass(item)">
              {{ formatMedicationStatus(item) }}
            </p>
          </div>
        </div>
      </article>
    </div>

    <MedicationsPagination
      v-if="props.items.length"
      stacked
      :page="props.page"
      :total-pages="props.totalPages"
      :total="props.total"
      :page-start="props.pageStart"
      :page-end="props.pageEnd"
      :per-page-value="props.perPageValue"
      :per-page-options="props.perPageOptions"
      @update:per-page-value="emit('update:perPageValue', $event)"
      @prev-page="emit('prevPage')"
      @next-page="emit('nextPage')"
    />

    <div v-if="!props.items.length" class="p-8 text-center text-sm text-slate-500">
      {{ props.loading ? "Загрузка..." : "Список лекарств пуст. Добавьте первое лекарство." }}
    </div>
  </UiCard>
</template>

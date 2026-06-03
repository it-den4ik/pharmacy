<script setup lang="ts">
import {
  mdiChevronLeft,
  mdiChevronRight,
  mdiDeleteOutline,
  mdiDotsVertical,
  mdiPencilOutline,
} from "@mdi/js";
import { DropdownMenuContent, DropdownMenuItem, DropdownMenuPortal, DropdownMenuRoot, DropdownMenuTrigger } from "reka-ui";
import type { MedicationListItem } from "@/types";
import AppIcon from "@/components/AppIcon.vue";
import { UiButton, UiCard, UiSelect } from "@/components/ui";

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

function formatStatus(item: MedicationListItem) {
  if (item.status === "expired") return "просрочен";
  if (item.status === "expiring") return `осталось ${item.daysLeft} дн`;
  return `осталось ${item.daysLeft} дн`;
}

function statusColorClass(item: MedicationListItem) {
  if (item.status === "expired") return "text-red-600";
  if (item.status === "expiring") return "text-amber-600";
  return "text-emerald-600";
}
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
            <p class="text-xs font-semibold" :class="statusColorClass(item)">
              {{ formatStatus(item) }}
            </p>
          </div>
        </div>
      </article>
    </div>

    <div
      v-if="props.items.length"
      class="flex flex-col gap-3 border-t border-slate-100 px-4 py-3 text-sm text-slate-500"
    >
      <p class="text-center">Показано {{ props.pageStart }}-{{ props.pageEnd }} из {{ props.total }}</p>
      <div class="flex items-center justify-center gap-3">
        <div class="w-[88px]">
          <UiSelect
            :model-value="props.perPageValue"
            :options="props.perPageOptions"
            @update:model-value="emit('update:perPageValue', String($event))"
          />
        </div>
        <UiButton
          variant="secondary"
          class="grid h-7 w-7 place-items-center rounded-md px-0"
          :disabled="props.page <= 1"
          @click="emit('prevPage')"
        >
          <AppIcon :path="mdiChevronLeft" :size="16" />
        </UiButton>
        <span class="min-w-[64px] text-center text-xs text-slate-600"> {{ props.page }} / {{ props.totalPages }} </span>
        <UiButton
          variant="secondary"
          class="grid h-7 w-7 place-items-center rounded-md px-0"
          :disabled="props.page >= props.totalPages"
          @click="emit('nextPage')"
        >
          <AppIcon :path="mdiChevronRight" :size="16" />
        </UiButton>
      </div>
    </div>

    <div v-if="!props.items.length" class="p-8 text-center text-sm text-slate-500">
      {{ props.loading ? "Загрузка..." : "Список лекарств пуст. Добавьте первое лекарство." }}
    </div>
  </UiCard>
</template>

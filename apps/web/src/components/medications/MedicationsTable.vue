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
</script>

<template>
  <UiCard class="overflow-hidden rounded-xl p-0">
    <div class="overflow-x-auto">
      <table class="min-w-full text-left text-[14px]">
        <thead class="bg-white text-slate-500">
          <tr>
            <th class="border-b border-slate-100 px-4 py-3 font-semibold">Название</th>
            <th class="border-b border-slate-100 px-4 py-3 font-semibold">Форма</th>
            <th class="border-b border-slate-100 px-4 py-3 font-semibold">Дозировка</th>
            <th class="border-b border-slate-100 px-4 py-3 font-semibold">Схема приема</th>
            <th class="border-b border-slate-100 px-4 py-3 font-semibold">Остаток</th>
            <th class="border-b border-slate-100 px-4 py-3 font-semibold">Срок годности</th>
            <th class="border-b border-slate-100 px-4 py-3 font-semibold">Действия</th>
          </tr>
        </thead>
        <tbody v-if="props.items.length" class="divide-y divide-slate-100 bg-white text-slate-700">
          <tr v-for="item in props.items" :key="item.id" class="hover:bg-slate-50/40">
            <td class="px-4 py-4">
              <p class="font-semibold text-slate-900">{{ item.name }}</p>
            </td>
            <td class="px-4 py-4">{{ item.form }}</td>
            <td class="px-4 py-4">{{ item.dosage }}</td>
            <td class="px-4 py-4">{{ item.schedule }}</td>
            <td class="px-4 py-4 font-medium">{{ item.quantity }} из {{ item.initialQuantity }}</td>
            <td class="px-4 py-4">
              <p class="font-medium">{{ item.expiryDate }}</p>
              <p class="text-xs font-semibold" :class="item.status === 'expired' ? 'text-red-600' : item.status === 'expiring' ? 'text-amber-600' : 'text-emerald-600'">
                {{ formatStatus(item) }}
              </p>
            </td>
            <td class="px-4 py-4">
              <div class="flex items-center gap-2">
                <UiButton
                  variant="secondary"
                  class="grid h-8 w-8 place-items-center rounded-md px-0 text-slate-500"
                  @click="emit('edit', item)"
                >
                  <AppIcon :path="mdiPencilOutline" :size="16" />
                </UiButton>
                <DropdownMenuRoot>
                  <DropdownMenuTrigger
                    class="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-500 transition-colors hover:bg-slate-50"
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
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div v-if="props.items.length" class="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-sm text-slate-500">
      <p>Показано {{ props.pageStart }}-{{ props.pageEnd }} из {{ props.total }}</p>
      <div class="flex items-center gap-3">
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

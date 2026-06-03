<script setup lang="ts">
import { mdiChevronLeft, mdiChevronRight } from "@mdi/js";
import AppIcon from "@/components/AppIcon.vue";
import { UiButton, UiSelect } from "@/components/ui";

type SelectOption = { value: string; label: string };

defineProps<{
  page: number;
  totalPages: number;
  total: number;
  pageStart: number;
  pageEnd: number;
  perPageValue: string;
  perPageOptions: SelectOption[];
  stacked?: boolean;
}>();

const emit = defineEmits<{
  prevPage: [];
  nextPage: [];
  "update:perPageValue": [value: string];
}>();
</script>

<template>
  <div
    :class="[
      'border-t border-slate-100 px-4 py-3 text-sm text-slate-500',
      stacked ? 'flex flex-col gap-3' : 'flex items-center justify-between',
    ]"
  >
    <p :class="stacked ? 'text-center' : ''">Показано {{ pageStart }}-{{ pageEnd }} из {{ total }}</p>
    <div :class="['flex items-center gap-3', stacked ? 'justify-center' : '']">
      <div class="w-[88px]">
        <UiSelect
          :model-value="perPageValue"
          :options="perPageOptions"
          @update:model-value="emit('update:perPageValue', String($event))"
        />
      </div>
      <UiButton
        variant="secondary"
        class="grid h-7 w-7 place-items-center rounded-md px-0"
        :disabled="page <= 1"
        @click="emit('prevPage')"
      >
        <AppIcon :path="mdiChevronLeft" :size="16" />
      </UiButton>
      <span class="min-w-[64px] text-center text-xs text-slate-600">{{ page }} / {{ totalPages }}</span>
      <UiButton
        variant="secondary"
        class="grid h-7 w-7 place-items-center rounded-md px-0"
        :disabled="page >= totalPages"
        @click="emit('nextPage')"
      >
        <AppIcon :path="mdiChevronRight" :size="16" />
      </UiButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import { mdiMagnify } from "@mdi/js";
import type { MedicationFilter } from "@/types";
import { UiButton, UiInput, UiSelect } from "@/components/ui";

type SelectOption = { value: string; label: string };

defineProps<{
  search: string;
  filter: MedicationFilter;
  sortValue: string;
  filterOptions: SelectOption[];
  sortOptions: SelectOption[];
  stacked?: boolean;
}>();

const emit = defineEmits<{
  "update:search": [value: string];
  "update:filter": [value: MedicationFilter];
  "update:sortValue": [value: string];
  create: [];
}>();
</script>

<template>
  <div :class="stacked ? 'flex w-full flex-col gap-2' : 'flex w-full flex-wrap items-center justify-between gap-2'">
    <div :class="stacked ? 'grid w-full gap-2' : 'flex flex-wrap items-end gap-2'">
      <UiInput
        :model-value="search"
        label="Поиск"
        :hide-label="true"
        placeholder="Поиск лекарства"
        :leading-icon-path="mdiMagnify"
        :class="stacked ? 'w-full' : 'min-w-[210px]'"
        @update:model-value="emit('update:search', String($event))"
      />
      <label :class="stacked ? 'grid w-full gap-1.5' : 'grid min-w-[240px] gap-1.5'">
        <UiSelect
          :model-value="filter"
          :options="filterOptions"
          @update:model-value="emit('update:filter', $event as MedicationFilter)"
        />
      </label>
      <label :class="stacked ? 'grid w-full gap-1.5' : 'grid min-w-[180px] gap-1.5'">
        <UiSelect
          :model-value="sortValue"
          :options="sortOptions"
          @update:model-value="emit('update:sortValue', String($event))"
        />
      </label>
    </div>
    <UiButton :class="stacked ? 'h-[40px] w-full gap-1' : 'h-[40px] gap-1'" @click="emit('create')">
      <span class="text-base">+</span>Добавить лекарство
    </UiButton>
  </div>
</template>

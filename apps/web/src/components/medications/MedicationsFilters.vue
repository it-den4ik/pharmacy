<script setup lang="ts">
import { mdiMagnify } from "@mdi/js";
import type { MedicationFilter } from "@/types";
import { UiButton, UiInput, UiSelect } from "@/components/ui";

type SelectOption = {
  value: string;
  label: string;
};

const props = defineProps<{
  search: string;
  filter: MedicationFilter;
  sortValue: string;
  filterOptions: SelectOption[];
  sortOptions: SelectOption[];
}>();

const emit = defineEmits<{
  "update:search": [value: string];
  "update:filter": [value: MedicationFilter];
  "update:sortValue": [value: string];
  create: [];
}>();
</script>

<template>
  <div class="flex flex-wrap justify-between items-center gap-2 w-full">
    <div class="flex flex-wrap items-end gap-2">
      <UiInput
        :model-value="props.search"
        label="Поиск"
        :hide-label="true"
        placeholder="Поиск лекарства"
        :leading-icon-path="mdiMagnify"
        class="min-w-[210px]"
        @update:model-value="emit('update:search', String($event))"
      />
      <label class="grid gap-1.5 min-w-[240px]">
        <UiSelect
          :model-value="props.filter"
          :options="props.filterOptions"
          @update:model-value="emit('update:filter', $event as MedicationFilter)"
        />
      </label>
      <label class="grid gap-1.5 min-w-[180px]">
        <UiSelect
          :model-value="props.sortValue"
          :options="props.sortOptions"
          @update:model-value="emit('update:sortValue', String($event))"
        />
      </label>
    </div>
    <UiButton class="gap-1 h-[40px]" @click="emit('create')"><span class="text-base">+</span>Добавить лекарство</UiButton>
  </div>
</template>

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
  <div class="flex w-full flex-col gap-2">
    <div class="grid w-full gap-2">
      <UiInput
        :model-value="props.search"
        label="Поиск"
        :hide-label="true"
        placeholder="Поиск лекарства"
        :leading-icon-path="mdiMagnify"
        class="w-full"
        @update:model-value="emit('update:search', String($event))"
      />
      <label class="grid w-full gap-1.5">
        <UiSelect
          :model-value="props.filter"
          :options="props.filterOptions"
          @update:model-value="emit('update:filter', $event as MedicationFilter)"
        />
      </label>
      <label class="grid w-full gap-1.5">
        <UiSelect
          :model-value="props.sortValue"
          :options="props.sortOptions"
          @update:model-value="emit('update:sortValue', String($event))"
        />
      </label>
    </div>
    <UiButton class="h-[40px] w-full gap-1" @click="emit('create')">
      <span class="text-base">+</span>Добавить лекарство
    </UiButton>
  </div>
</template>

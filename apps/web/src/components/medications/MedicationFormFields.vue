<script setup lang="ts">
import { toRef } from "vue";
import { useMedicationQuantity } from "@/composables/useMedicationQuantity";
import { UiInput } from "@/components/ui";

const props = defineProps<{
  schedule: string;
  initialQuantity: number;
  quantity: number;
  expiryDate: string;
  singleColumn?: boolean;
}>();

const emit = defineEmits<{
  "update:schedule": [value: string];
  "update:initialQuantity": [value: number];
  "update:quantity": [value: number];
  "update:expiryDate": [value: string];
}>();

const { quantityValue, updateInitialQuantity, increaseQuantity, decreaseQuantity } = useMedicationQuantity(
  toRef(props, "quantity"),
  toRef(props, "initialQuantity"),
  {
    updateQuantity: (value) => emit("update:quantity", value),
    updateInitialQuantity: (value) => emit("update:initialQuantity", value),
  },
);
</script>

<template>
  <label :class="singleColumn ? 'grid min-w-0 gap-1.5' : 'grid gap-1.5 md:col-span-2'">
    <span class="text-sm font-medium text-slate-700">Схема приема <span class="text-rose-600">*</span></span>
    <UiInput
      :model-value="schedule"
      label="Схема приема"
      :hide-label="true"
      class="min-w-0 max-w-full"
      placeholder="Например: по 1 таблетке 2 раза в день"
      @update:model-value="emit('update:schedule', String($event))"
    />
  </label>

  <label class="grid min-w-0 gap-1.5">
    <span class="text-sm font-medium text-slate-700">Количество в упаковке <span class="text-rose-600">*</span></span>
    <UiInput
      :model-value="initialQuantity"
      type="number"
      label="Количество в упаковке"
      :hide-label="true"
      class="min-w-0 max-w-full"
      placeholder="Например: 20"
      min="1"
      @update:model-value="updateInitialQuantity($event)"
    />
  </label>

  <label class="grid min-w-0 gap-1.5">
    <span class="text-sm font-medium text-slate-700">Текущее количество <span class="text-rose-600">*</span></span>
    <div class="flex h-11 min-w-0 max-w-full items-center rounded-xl border border-slate-300 bg-white">
      <button
        type="button"
        class="grid h-full w-12 shrink-0 place-items-center text-xl text-slate-500 transition-colors hover:bg-slate-50"
        @click="decreaseQuantity"
      >
        −
      </button>
      <input
        v-model="quantityValue"
        type="number"
        min="0"
        class="h-full min-w-0 flex-1 border-x border-slate-200 text-center text-base font-medium text-slate-900 outline-none md:text-sm"
      />
      <button
        type="button"
        class="grid h-full w-12 shrink-0 place-items-center text-xl text-slate-500 transition-colors hover:bg-slate-50"
        @click="increaseQuantity"
      >
        +
      </button>
    </div>
  </label>

  <label :class="singleColumn ? 'grid min-w-0 gap-1.5' : 'grid gap-1.5 md:col-span-2'">
    <span class="text-sm font-medium text-slate-700">Срок годности <span class="text-rose-600">*</span></span>
    <UiInput
      :model-value="expiryDate"
      type="date"
      label="Срок годности"
      :hide-label="true"
      class="min-w-0 max-w-full [box-sizing:border-box]"
      @update:model-value="emit('update:expiryDate', String($event))"
    />
  </label>
</template>

<script setup lang="ts">
import { computed, toRef } from "vue";
import { useBodyScrollLock } from "@/composables/useBodyScrollLock";
import { UiButton, UiCard, UiInput } from "@/components/ui";
import MedicationProductFields from "@/components/medications/MedicationProductFields.vue";

const props = defineProps<{
  open: boolean;
  isEdit: boolean;
  drugProductId: string | null;
  name: string;
  formValue: string;
  dosage: string;
  schedule: string;
  initialQuantity: number;
  quantity: number;
  expiryDate: string;
  errorMessage: string;
}>();

useBodyScrollLock(toRef(props, "open"));

const emit = defineEmits<{
  close: [];
  submit: [];
  "update:drugProductId": [value: string | null];
  "update:name": [value: string];
  "update:formValue": [value: string];
  "update:dosage": [value: string];
  "update:schedule": [value: string];
  "update:initialQuantity": [value: number];
  "update:quantity": [value: number];
  "update:expiryDate": [value: string];
}>();

const quantityValue = computed({
  get: () => String(props.quantity),
  set: (value: string) => {
    const nextValue = Number(value);
    if (!Number.isFinite(nextValue)) {
      emit("update:quantity", 0);
      return;
    }
    emit("update:quantity", Math.max(0, Math.floor(nextValue)));
  },
});

function updateInitialQuantity(value: string | number) {
  const parsed = Number(value);
  const nextInitial = Number.isFinite(parsed) ? Math.max(1, Math.floor(parsed)) : 1;
  emit("update:initialQuantity", nextInitial);
  if (props.quantity > nextInitial) {
    emit("update:quantity", nextInitial);
  }
}

function increaseQuantity() {
  emit("update:quantity", props.quantity + 1);
}

function decreaseQuantity() {
  emit("update:quantity", Math.max(0, props.quantity - 1));
}
</script>

<template>
  <div v-if="props.open" class="fixed inset-0 z-50 grid place-items-center bg-slate-900/40 p-4">
    <UiCard class="max-h-[92dvh] w-full max-w-5xl overflow-y-auto p-5 md:p-6">
      <div class="mb-5 flex items-center justify-between">
        <h2 class="text-2xl font-bold">{{ props.isEdit ? "Редактировать лекарство" : "Добавить лекарство" }}</h2>
        <UiButton variant="secondary" class="h-8 w-8 px-0" @click="emit('close')">✕</UiButton>
      </div>
      <form class="grid gap-4 md:grid-cols-2" @submit.prevent="emit('submit')">
        <MedicationProductFields
          :drug-product-id="props.drugProductId"
          :name="props.name"
          :form-value="props.formValue"
          :dosage="props.dosage"
          @update:drug-product-id="emit('update:drugProductId', $event)"
          @update:name="emit('update:name', $event)"
          @update:form-value="emit('update:formValue', $event)"
          @update:dosage="emit('update:dosage', $event)"
        />

        <label class="grid gap-1.5 md:col-span-2">
          <span class="text-sm font-medium text-slate-700">Схема приема <span class="text-rose-600">*</span></span>
          <UiInput
            :model-value="props.schedule"
            label="Схема приема"
            :hide-label="true"
            placeholder="Например: по 1 таблетке 2 раза в день"
            @update:model-value="emit('update:schedule', String($event))"
          />
        </label>

        <label class="grid gap-1.5">
          <span class="text-sm font-medium text-slate-700">Количество в упаковке <span class="text-rose-600">*</span></span>
          <UiInput
            :model-value="props.initialQuantity"
            type="number"
            label="Количество в упаковке"
            :hide-label="true"
            placeholder="Например: 20"
            min="1"
            @update:model-value="updateInitialQuantity($event)"
          />
        </label>

        <label class="grid gap-1.5">
          <span class="text-sm font-medium text-slate-700">Текущее количество <span class="text-rose-600">*</span></span>
          <div class="flex h-11 items-center rounded-xl border border-slate-300 bg-white">
            <button
              type="button"
              class="grid h-full w-12 place-items-center text-xl text-slate-500 transition-colors hover:bg-slate-50"
              @click="decreaseQuantity"
            >
              −
            </button>
            <input
              v-model="quantityValue"
              type="number"
              min="0"
              class="h-full flex-1 border-x border-slate-200 text-center text-base font-medium text-slate-900 outline-none md:text-sm"
            />
            <button
              type="button"
              class="grid h-full w-12 place-items-center text-xl text-slate-500 transition-colors hover:bg-slate-50"
              @click="increaseQuantity"
            >
              +
            </button>
          </div>
        </label>

        <label class="grid gap-1.5 md:col-span-2">
          <span class="text-sm font-medium text-slate-700">Срок годности <span class="text-rose-600">*</span></span>
          <UiInput
            :model-value="props.expiryDate"
            type="date"
            label="Срок годности"
            :hide-label="true"
            @update:model-value="emit('update:expiryDate', String($event))"
          />
        </label>

        <p v-if="props.errorMessage" class="md:col-span-2 text-sm text-red-600">{{ props.errorMessage }}</p>
        <div class="md:col-span-2 flex justify-end gap-2">
          <UiButton type="button" variant="secondary" @click="emit('close')">Отмена</UiButton>
          <UiButton type="submit">{{ props.isEdit ? "Сохранить изменения" : "Добавить лекарство" }}</UiButton>
        </div>
      </form>
    </UiCard>
  </div>
</template>

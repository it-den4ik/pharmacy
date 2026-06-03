<script setup lang="ts">
import { toRef } from "vue";
import { useBodyScrollLock } from "@/composables/useBodyScrollLock";
import { UiButton, UiCard } from "@/components/ui";
import MedicationFormFields from "@/components/medications/MedicationFormFields.vue";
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

useBodyScrollLock(toRef(props, "open"));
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
        <MedicationFormFields
          :schedule="props.schedule"
          :initial-quantity="props.initialQuantity"
          :quantity="props.quantity"
          :expiry-date="props.expiryDate"
          @update:schedule="emit('update:schedule', $event)"
          @update:initial-quantity="emit('update:initialQuantity', $event)"
          @update:quantity="emit('update:quantity', $event)"
          @update:expiry-date="emit('update:expiryDate', $event)"
        />
        <p v-if="props.errorMessage" class="md:col-span-2 text-sm text-red-600">{{ props.errorMessage }}</p>
        <div class="flex justify-end gap-2 md:col-span-2">
          <UiButton type="button" variant="secondary" @click="emit('close')">Отмена</UiButton>
          <UiButton type="submit">{{ props.isEdit ? "Сохранить изменения" : "Добавить лекарство" }}</UiButton>
        </div>
      </form>
    </UiCard>
  </div>
</template>

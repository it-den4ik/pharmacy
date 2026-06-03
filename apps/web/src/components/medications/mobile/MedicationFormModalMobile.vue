<script setup lang="ts">
import { computed, ref, toRef } from "vue";
import { useBodyScrollLock } from "@/composables/useBodyScrollLock";
import { useBottomSheetDrag } from "@/composables/useBottomSheetDrag";
import { UiButton } from "@/components/ui";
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

const sheetRef = ref<HTMLElement | null>(null);

const { dragOffset, isDragging, onTouchStart, onTouchMove, onTouchEnd, animateClose } = useBottomSheetDrag({
  open: toRef(props, "open"),
  onClose: () => emit("close"),
  getCloseDistance: () => sheetRef.value?.offsetHeight ?? window.innerHeight,
});

const sheetTransition = computed(() => !isDragging.value);

const sheetStyle = computed(() => ({
  transform: `translateY(${dragOffset.value}px)`,
}));

const backdropStyle = computed(() => {
  const distance = sheetRef.value?.offsetHeight ?? window.innerHeight;
  const progress = Math.min(1, dragOffset.value / distance);
  return { opacity: String(0.4 * (1 - progress)) };
});
</script>

<template>
  <Teleport to="body">
    <div v-if="props.open" class="fixed inset-0 z-50 flex flex-col justify-end">
      <button
        type="button"
        class="absolute inset-0 bg-slate-900 transition-opacity duration-300 ease-out"
        :style="backdropStyle"
        aria-label="Закрыть"
        @click="animateClose"
      />

      <section
        ref="sheetRef"
        role="dialog"
        aria-modal="true"
        class="relative flex max-h-[min(92dvh,100%)] w-full flex-col overflow-hidden rounded-t-2xl border border-b-0 border-slate-200 bg-white shadow-[0_-8px_30px_rgba(15,23,42,0.12)]"
        :class="sheetTransition ? 'transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]' : ''"
        :style="sheetStyle"
      >
        <div
          class="shrink-0 touch-none cursor-grab active:cursor-grabbing"
          @touchstart.passive="onTouchStart"
          @touchmove="onTouchMove"
          @touchend="onTouchEnd"
          @touchcancel="onTouchEnd"
        >
          <div class="flex justify-center pb-1 pt-3">
            <span class="h-1 w-10 rounded-full bg-slate-300" aria-hidden="true" />
          </div>
          <div class="flex items-start justify-between gap-3 px-4 pb-3">
            <h2 class="text-xl font-bold leading-tight">
              {{ props.isEdit ? "Редактировать лекарство" : "Добавить лекарство" }}
            </h2>
            <UiButton variant="secondary" class="h-8 w-8 shrink-0 px-0" @click="animateClose">✕</UiButton>
          </div>
        </div>

        <form class="flex min-h-0 flex-1 flex-col" @submit.prevent="emit('submit')">
          <div class="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain px-4 pb-4">
            <div class="grid min-w-0 gap-4">
              <MedicationProductFields
                single-column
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
                single-column
                :schedule="props.schedule"
                :initial-quantity="props.initialQuantity"
                :quantity="props.quantity"
                :expiry-date="props.expiryDate"
                @update:schedule="emit('update:schedule', $event)"
                @update:initial-quantity="emit('update:initialQuantity', $event)"
                @update:quantity="emit('update:quantity', $event)"
                @update:expiry-date="emit('update:expiryDate', $event)"
              />
              <p v-if="props.errorMessage" class="text-sm text-red-600">{{ props.errorMessage }}</p>
            </div>
          </div>

          <div class="shrink-0 border-t border-slate-200 bg-white px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <div class="flex flex-col-reverse gap-2">
              <UiButton type="button" variant="secondary" class="w-full" @click="animateClose">Отмена</UiButton>
              <UiButton type="submit" class="w-full">{{ props.isEdit ? "Сохранить" : "Добавить" }}</UiButton>
            </div>
          </div>
        </form>
      </section>
    </div>
  </Teleport>
</template>

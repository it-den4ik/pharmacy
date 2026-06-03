<script setup lang="ts">
import { computed } from "vue";
import { UiButton, UiCard, UiInput, UiSelect } from "@/components/ui";

const props = defineProps<{
  open: boolean;
  isEdit: boolean;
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
  "update:name": [value: string];
  "update:formValue": [value: string];
  "update:dosage": [value: string];
  "update:schedule": [value: string];
  "update:initialQuantity": [value: number];
  "update:quantity": [value: number];
  "update:expiryDate": [value: string];
}>();

const formOptions = [
  { value: "Таблетки", label: "Таблетки" },
  { value: "Капсулы", label: "Капсулы" },
  { value: "Сироп", label: "Сироп" },
  { value: "Капли", label: "Капли" },
  { value: "Раствор", label: "Раствор" },
  { value: "Суспензия", label: "Суспензия" },
  { value: "Порошок", label: "Порошок" },
  { value: "Спрей", label: "Спрей" },
  { value: "Мазь", label: "Мазь" },
  { value: "Крем", label: "Крем" },
  { value: "Гель", label: "Гель" },
  { value: "Свечи", label: "Свечи" },
  { value: "Ампулы", label: "Ампулы" },
  { value: "Пластырь", label: "Пластырь" },
  { value: "Ингалятор", label: "Ингалятор" },
];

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
  <div v-if="props.open" class="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-0">
    <UiCard class="max-h-[92dvh] w-full max-w-5xl overflow-y-auto rounded-b-none p-4">
      <div class="mb-4 flex items-start justify-between gap-3">
        <h2 class="text-xl font-bold leading-tight">
          {{ props.isEdit ? "Редактировать лекарство" : "Добавить лекарство" }}
        </h2>
        <UiButton variant="secondary" class="h-8 w-8 shrink-0 px-0" @click="emit('close')">✕</UiButton>
      </div>
      <form class="grid gap-4" @submit.prevent="emit('submit')">
        <label class="grid gap-1.5">
          <span class="text-sm font-medium text-slate-700">Название лекарства <span class="text-rose-600">*</span></span>
          <UiInput
            :model-value="props.name"
            label="Название лекарства"
            :hide-label="true"
            placeholder="Введите название лекарства"
            @update:model-value="emit('update:name', String($event))"
          />
        </label>

        <label class="grid gap-1.5">
          <span class="text-sm font-medium text-slate-700">Форма выпуска <span class="text-rose-600">*</span></span>
          <UiSelect
            :model-value="props.formValue"
            :options="formOptions"
            placeholder="Выберите форму"
            @update:model-value="emit('update:formValue', String($event))"
          />
        </label>

        <label class="grid gap-1.5">
          <span class="text-sm font-medium text-slate-700">Дозировка (мг/мл) <span class="text-rose-600">*</span></span>
          <UiInput
            :model-value="props.dosage"
            label="Дозировка"
            :hide-label="true"
            placeholder="Например: 200 мг/5 мл"
            @update:model-value="emit('update:dosage', String($event))"
          />
        </label>

        <label class="grid gap-1.5">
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
              class="h-full flex-1 border-x border-slate-200 text-center text-sm font-medium text-slate-900 outline-none"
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

        <label class="grid gap-1.5">
          <span class="text-sm font-medium text-slate-700">Срок годности <span class="text-rose-600">*</span></span>
          <UiInput
            :model-value="props.expiryDate"
            type="date"
            label="Срок годности"
            :hide-label="true"
            @update:model-value="emit('update:expiryDate', String($event))"
          />
        </label>

        <p v-if="props.errorMessage" class="text-sm text-red-600">{{ props.errorMessage }}</p>
        <div class="flex flex-col-reverse gap-2">
          <UiButton type="button" variant="secondary" class="w-full" @click="emit('close')">Отмена</UiButton>
          <UiButton type="submit" class="w-full">
            {{ props.isEdit ? "Сохранить" : "Добавить" }}
          </UiButton>
        </div>
      </form>
    </UiCard>
  </div>
</template>

<script setup lang="ts">
import {
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectPortal,
  SelectRoot,
  SelectTrigger,
  SelectValue,
  SelectViewport,
} from "reka-ui";
import { mdiCheck, mdiChevronDown } from "@mdi/js";
import AppIcon from "@/components/AppIcon.vue";

type UiSelectOption = {
  label: string;
  value: string;
};

const modelValue = defineModel<string>({ default: "" });

withDefaults(
  defineProps<{
    options: UiSelectOption[];
    placeholder?: string;
    disabled?: boolean;
  }>(),
  {
    placeholder: "Выберите",
    disabled: false,
  },
);
</script>

<template>
  <SelectRoot v-model="modelValue" :disabled="disabled">
    <SelectTrigger
      class="inline-flex h-11 w-full items-center justify-between rounded-lg border border-slate-300 bg-white px-3 text-base md:text-sm text-slate-900 outline-none transition-colors focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
    >
      <SelectValue :placeholder="placeholder" />
      <AppIcon :path="mdiChevronDown" :size="18" class="text-slate-400" />
    </SelectTrigger>

    <SelectPortal>
      <SelectContent
        position="popper"
        side="bottom"
        align="start"
        :side-offset="6"
        :collision-padding="12"
        class="z-[100] w-[var(--reka-select-trigger-width)] overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg"
      >
        <SelectViewport class="max-h-[min(14rem,50dvh)] overflow-y-auto overscroll-contain p-1">
          <SelectItem
            v-for="option in options"
            :key="option.value"
            :value="option.value"
            class="relative flex min-h-9 select-none items-center rounded-md pl-8 pr-3 text-sm text-slate-700 outline-none data-[highlighted]:bg-slate-100"
          >
            <span class="absolute left-2 inline-flex w-4 items-center justify-center">
              <SelectItemIndicator>
                <AppIcon :path="mdiCheck" :size="16" class="text-brand-600" />
              </SelectItemIndicator>
            </span>
            <SelectItemText>{{ option.label }}</SelectItemText>
          </SelectItem>
        </SelectViewport>
      </SelectContent>
    </SelectPortal>
  </SelectRoot>
</template>

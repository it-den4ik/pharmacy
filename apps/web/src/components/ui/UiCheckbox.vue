<script setup lang="ts">
import { CheckboxIndicator, CheckboxRoot } from "reka-ui";
import { mdiCheck } from "@mdi/js";
import AppIcon from "@/components/AppIcon.vue";

const modelValue = defineModel<boolean>({ default: false });

defineProps<{
  label: string;
}>();
</script>

<template>
  <label class="inline-flex items-center gap-2 text-sm text-slate-700">
    <CheckboxRoot
      v-model="modelValue"
      class="grid h-4 w-4 place-items-center rounded border border-slate-300 bg-white data-[state=checked]:border-brand-600 data-[state=checked]:bg-brand-600"
    >
      <CheckboxIndicator class="text-white">
        <AppIcon :path="mdiCheck" :size="12" />
      </CheckboxIndicator>
    </CheckboxRoot>
    <span>{{ label }}</span>
  </label>
</template>

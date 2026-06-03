<script setup lang="ts">
import AppIcon from "@/components/AppIcon.vue";

defineOptions({ inheritAttrs: false });

const modelValue = defineModel<string | number>({ default: "" });

defineProps<{
  label: string;
  id?: string;
  placeholder?: string;
  type?: "text" | "email" | "password" | "number" | "date";
  leadingIconPath?: string;
  hideLabel?: boolean;
}>();
</script>

<template>
  <label class="grid min-w-0 gap-1.5">
    <span v-if="!hideLabel" class="text-sm font-medium text-slate-700">{{ label }}</span>
    <div class="relative min-w-0 max-w-full">
      <AppIcon
        v-if="leadingIconPath"
        :path="leadingIconPath"
        :size="18"
        class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
      />
      <input
        :id="id"
        v-model="modelValue"
        :type="type ?? 'text'"
        :placeholder="placeholder"
        v-bind="$attrs"
        :class="[
          'box-border h-11 min-w-0 max-w-full w-full rounded-xl border border-slate-300 bg-white text-base md:text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20',
          type === 'date' ? 'appearance-none' : '',
          leadingIconPath ? 'pl-10 pr-3' : 'px-3',
        ]"
      />
    </div>
  </label>
</template>

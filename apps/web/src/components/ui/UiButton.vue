<script setup lang="ts">
import { Primitive } from "reka-ui";

const props = withDefaults(
  defineProps<{
    variant?: "primary" | "secondary";
    size?: "md" | "lg";
    as?: "button" | "a" | "div" | "span";
    disabled?: boolean;
    type?: "button" | "submit" | "reset";
  }>(),
  {
    variant: "primary",
    size: "md",
    as: "button",
    disabled: false,
    type: "button",
  },
);
</script>

<template>
  <Primitive
    :as="props.as"
    :type="props.as === 'button' ? props.type : undefined"
    :disabled="props.as === 'button' ? props.disabled : undefined"
    :class="[
      'inline-flex items-center justify-center rounded-lg font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/60 disabled:cursor-not-allowed disabled:opacity-60',
      props.size === 'lg' ? 'h-11 px-5 text-[15px]' : 'h-9 px-3.5 text-[13px]',
      props.variant === 'primary'
        ? 'bg-brand-600 text-white hover:bg-brand-700'
        : 'border border-slate-200 bg-white text-slate-900 hover:bg-slate-100',
    ]"
  >
    <slot />
  </Primitive>
</template>

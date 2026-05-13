<script setup lang="ts">
import { computed } from "vue";
import { Primitive } from "reka-ui";

const props = withDefaults(
  defineProps<{
    as?: "div" | "span";
    pulse?: boolean;
    rounded?: "sm" | "md" | "full";
  }>(),
  {
    as: "div",
    pulse: true,
    rounded: "md",
  },
);

const roundedClass = computed(() => {
  if (props.rounded === "sm") return "rounded-sm";
  if (props.rounded === "full") return "rounded-full";
  return "rounded-md";
});
</script>

<template>
  <Primitive
    :as="props.as"
    :class="['bg-slate-200/80', roundedClass, props.pulse ? 'animate-pulse' : '']"
    aria-hidden="true"
  />
</template>

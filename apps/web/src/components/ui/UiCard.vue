<script setup lang="ts">
import { Primitive } from "reka-ui";

const props = withDefaults(
  defineProps<{
    as?: "article" | "section" | "div";
  }>(),
  {
    as: "article",
  },
);
</script>

<template>
  <Primitive
    :as="props.as"
    class="rounded-2xl border border-slate-200 bg-white shadow-[0_1px_0_rgba(15,23,42,0.04)]"
  >
    <slot />
  </Primitive>
</template>

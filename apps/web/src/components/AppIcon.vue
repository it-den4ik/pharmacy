<script setup lang="ts">
defineProps<{
  path: string;
  size?: number;
  class?: string;
}>();
</script>

<template>
  <svg :width="size ?? 18" :height="size ?? 18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" :class="$props.class">
    <path :d="path" />
  </svg>
</template>

<script setup lang="ts">
import { useIsMobile } from "@/composables/useIsMobile";
import AppLayoutDesktop from "@/layouts/AppLayoutDesktop.vue";
import AppLayoutMobile from "@/layouts/AppLayoutMobile.vue";

const isMobile = useIsMobile();
</script>

<template>
  <AppLayoutMobile v-if="isMobile" />
  <AppLayoutDesktop v-else />
</template>

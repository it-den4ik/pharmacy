<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { mdiCellphoneArrowDown } from "@mdi/js";
import AppIcon from "@/components/AppIcon.vue";
import { UiCard } from "@/components/ui";

const standalone = ref(false);

const isIos = computed(() => /iphone|ipad|ipod/i.test(navigator.userAgent));
const showHint = computed(() => isIos.value && !standalone.value);

onMounted(() => {
  standalone.value =
    window.matchMedia("(display-mode: standalone)").matches ||
    ("standalone" in navigator && Boolean((navigator as Navigator & { standalone?: boolean }).standalone));
});
</script>

<template>
  <UiCard v-if="showHint" class="rounded-xl p-4">
    <div class="flex items-start gap-3">
      <div class="inline-flex rounded-lg bg-emerald-50 p-2 text-emerald-600">
        <AppIcon :path="mdiCellphoneArrowDown" :size="20" />
      </div>
      <div>
        <h2 class="font-semibold text-slate-900">Добавить на iPhone</h2>
        <p class="mt-1 text-sm text-slate-500">Safari → «Поделиться» → «На экран Домой».</p>
      </div>
    </div>
  </UiCard>
</template>

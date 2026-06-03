<script setup lang="ts">
import { mdiAlertCircleOutline, mdiCalendarBlank, mdiCalendarClockOutline } from "@mdi/js";
import { SkeletonLoader, UiCard } from "@/components/ui";
import AppIcon from "@/components/AppIcon.vue";

defineProps<{
  total: number;
  expiring: number;
  expired: number;
  loading: boolean;
}>();
</script>

<template>
  <div class="grid grid-cols-3 gap-2">
    <UiCard class="flex flex-col gap-1 rounded-xl p-2.5">
      <div class="inline-flex w-fit rounded-lg bg-emerald-50 p-1.5 text-emerald-600">
        <AppIcon :path="mdiCalendarBlank" :size="16" />
      </div>
      <div class="flex flex-col gap-0.5">
        <p class="text-[10px] text-slate-500">Всего</p>
        <SkeletonLoader v-if="loading" class="h-7 w-10" />
        <p v-else class="text-xl font-black leading-none">{{ total }}</p>
      </div>
    </UiCard>
    <UiCard class="flex flex-col gap-1 rounded-xl p-2.5">
      <div class="inline-flex w-fit rounded-lg bg-amber-50 p-1.5 text-amber-600">
        <AppIcon :path="mdiCalendarClockOutline" :size="16" />
      </div>
      <div class="flex flex-col gap-0.5">
        <p class="text-[10px] text-slate-500">Скоро истекает</p>
        <SkeletonLoader v-if="loading" class="h-7 w-10" />
        <p v-else class="text-xl font-black leading-none text-amber-600">{{ expiring }}</p>
      </div>
    </UiCard>
    <UiCard class="flex flex-col gap-1 rounded-xl p-2.5">
      <div class="inline-flex w-fit rounded-lg bg-rose-50 p-1.5 text-rose-600">
        <AppIcon :path="mdiAlertCircleOutline" :size="16" />
      </div>
      <div class="flex flex-col gap-0.5">
        <p class="text-[10px] text-slate-500">Просрочено</p>
        <SkeletonLoader v-if="loading" class="h-7 w-10" />
        <p v-else class="text-xl font-black leading-none text-rose-600">{{ expired }}</p>
      </div>
    </UiCard>
  </div>
</template>

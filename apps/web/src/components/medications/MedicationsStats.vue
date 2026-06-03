<script setup lang="ts">
import { mdiAlertCircleOutline, mdiCalendarBlank, mdiCalendarClockOutline } from "@mdi/js";
import { SkeletonLoader, UiCard } from "@/components/ui";
import AppIcon from "@/components/AppIcon.vue";

defineProps<{
  total: number;
  expiring: number;
  expired: number;
  loading: boolean;
  compact?: boolean;
}>();
</script>

<template>
  <div :class="compact ? 'grid grid-cols-3 gap-2' : 'grid gap-3 md:grid-cols-3'">
    <UiCard :class="compact ? 'flex flex-col gap-1 rounded-xl p-2.5' : 'flex items-start gap-4 rounded-xl p-3.5'">
      <div
        :class="[
          'inline-flex rounded-lg bg-emerald-50 text-emerald-600',
          compact ? 'w-fit p-1.5' : 'mb-2 p-2',
        ]"
      >
        <AppIcon :path="mdiCalendarBlank" :size="compact ? 16 : 20" />
      </div>
      <div :class="compact ? 'flex flex-col gap-0.5' : 'flex flex-col justify-center gap-2'">
        <p :class="compact ? 'text-[10px] text-slate-500' : 'text-xs text-slate-500'">Всего лекарств</p>
        <SkeletonLoader v-if="loading" :class="compact ? 'h-7 w-10' : 'h-8 w-14'" />
        <p v-else :class="compact ? 'text-xl font-black leading-none' : 'text-2xl font-black leading-none'">
          {{ total }}
        </p>
        <p v-if="!compact" class="text-xs text-slate-500">в списке</p>
      </div>
    </UiCard>

    <UiCard :class="compact ? 'flex flex-col gap-1 rounded-xl p-2.5' : 'flex items-start gap-4 rounded-xl p-3.5'">
      <div
        :class="[
          'inline-flex rounded-lg bg-amber-50 text-amber-600',
          compact ? 'w-fit p-1.5' : 'mb-2 p-2',
        ]"
      >
        <AppIcon :path="mdiCalendarClockOutline" :size="compact ? 16 : 20" />
      </div>
      <div :class="compact ? 'flex flex-col gap-0.5' : 'flex flex-col justify-center gap-2'">
        <p :class="compact ? 'text-[10px] text-slate-500' : 'text-xs text-slate-500'">Срок заканчивается</p>
        <SkeletonLoader v-if="loading" :class="compact ? 'h-7 w-10' : 'h-8 w-14'" />
        <p
          v-else
          :class="[
            compact ? 'text-xl font-black leading-none text-amber-600' : 'text-2xl font-black leading-none',
          ]"
        >
          {{ expiring }}
        </p>
        <p v-if="!compact" class="text-xs text-slate-500">в течении 30 дней</p>
      </div>
    </UiCard>

    <UiCard :class="compact ? 'flex flex-col gap-1 rounded-xl p-2.5' : 'flex items-start gap-4 rounded-xl p-3.5'">
      <div
        :class="[
          'inline-flex rounded-lg bg-rose-50 text-rose-600',
          compact ? 'w-fit p-1.5' : 'mb-2 p-2',
        ]"
      >
        <AppIcon :path="mdiAlertCircleOutline" :size="compact ? 16 : 20" />
      </div>
      <div :class="compact ? 'flex flex-col gap-0.5' : 'flex flex-col justify-center gap-2'">
        <p :class="compact ? 'text-[10px] text-slate-500' : 'text-xs text-slate-500'">Просрочено</p>
        <SkeletonLoader v-if="loading" :class="compact ? 'h-7 w-10' : 'h-8 w-14'" />
        <p
          v-else
          :class="[
            compact ? 'text-xl font-black leading-none text-rose-600' : 'text-2xl font-black leading-none',
          ]"
        >
          {{ expired }}
        </p>
        <p v-if="!compact" class="text-xs text-slate-500">нужно проверить</p>
      </div>
    </UiCard>
  </div>
</template>

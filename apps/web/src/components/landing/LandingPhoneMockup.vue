<script setup lang="ts">
import { mdiMagnify, mdiPlus, mdiPill, mdiAlertCircleOutline } from "@mdi/js";
import AppIcon from "@/components/AppIcon.vue";
</script>

<template>
  <div class="relative mx-auto h-[430px] w-full max-w-[620px]">
    <div class="absolute left-8 top-8 h-[320px] w-[520px] rounded-[42%] bg-emerald-100/70 blur-sm"></div>

    <div class="absolute left-1/2 top-0 w-[560px] -translate-x-1/2">
      <div class="rounded-t-[18px] border border-slate-300 bg-gradient-to-b from-slate-100 to-slate-200 px-6 pb-2 pt-3 shadow-[0_14px_28px_rgba(15,23,42,0.18)]">
        <div class="h-[8px] w-[160px] mx-auto rounded-full bg-slate-300/80"></div>
      </div>

      <div class="rounded-b-[14px] border border-t-0 border-slate-300 bg-[#cfd5db] px-5 pb-3 pt-1">
        <div class="rounded-[10px] border border-slate-200 bg-[#f8fafc] p-3">
          <div class="mb-3 flex items-center justify-between">
            <h3 class="text-sm font-bold text-slate-900">Мои лекарства</h3>
            <button class="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-2 py-1 text-[10px] font-semibold text-white">
              <AppIcon :path="mdiPlus" :size="11" />
              Добавить
            </button>
          </div>

          <div class="mb-3 flex items-center gap-2">
            <div class="flex h-8 flex-1 items-center gap-2 rounded-lg border border-slate-200 bg-white px-2 text-[10px] text-slate-400">
              <AppIcon :path="mdiMagnify" :size="12" />
              Поиск лекарства
            </div>
            <div class="h-8 w-[90px] rounded-lg border border-slate-200 bg-white px-2 text-[10px] leading-8 text-slate-500">Все</div>
          </div>

          <div class="mb-3 grid grid-cols-3 gap-2">
            <div class="rounded-lg border border-slate-200 bg-white p-2">
              <p class="text-[9px] text-slate-400">Всего</p>
              <p class="text-lg font-bold leading-none text-slate-900">12</p>
            </div>
            <div class="rounded-lg border border-slate-200 bg-white p-2">
              <p class="text-[9px] text-slate-400">Скоро истекает</p>
              <p class="text-lg font-bold leading-none text-amber-600">3</p>
            </div>
            <div class="rounded-lg border border-slate-200 bg-white p-2">
              <p class="text-[9px] text-slate-400">Просрочено</p>
              <p class="text-lg font-bold leading-none text-rose-600">1</p>
            </div>
          </div>

          <div class="rounded-lg border border-slate-200 bg-white">
            <div class="grid grid-cols-[1.2fr_0.9fr_0.7fr] border-b border-slate-100 px-2 py-1 text-[9px] font-semibold text-slate-400">
              <span>Название</span>
              <span>Форма</span>
              <span>Срок</span>
            </div>
            <div class="grid grid-cols-[1.2fr_0.9fr_0.7fr] items-center px-2 py-1.5 text-[10px]">
              <span class="inline-flex items-center gap-1 text-slate-700"><AppIcon :path="mdiPill" :size="11" class="text-emerald-600" />Ибупрофен</span>
              <span class="text-slate-500">Таблетки</span>
              <span class="text-amber-600">12 дн</span>
            </div>
            <div class="grid grid-cols-[1.2fr_0.9fr_0.7fr] items-center border-t border-slate-100 px-2 py-1.5 text-[10px]">
              <span class="inline-flex items-center gap-1 text-slate-700"><AppIcon :path="mdiAlertCircleOutline" :size="11" class="text-rose-600" />Парацетамол</span>
              <span class="text-slate-500">Сироп</span>
              <span class="text-rose-600">Истек</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

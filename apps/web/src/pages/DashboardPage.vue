<script setup lang="ts">
import PwaInstallPanel from "@/components/PwaInstallPanel.vue";
</script>

<template>
  <section class="space-y-4">
    <div class="rounded-2xl border border-slate-200 bg-white p-6">
      <h1 class="text-2xl font-bold">Главная</h1>
      <p class="mt-2 text-slate-600">Краткий обзор и настройки приложения на телефоне.</p>
    </div>
    <PwaInstallPanel />
  </section>
</template>

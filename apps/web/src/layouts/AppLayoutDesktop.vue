<script setup lang="ts">
import { appNavItems, useAppLayout } from "@/composables/useAppLayout";
import AppIcon from "@/components/AppIcon.vue";
import UserProfileMenu from "@/components/UserProfileMenu.vue";

const { authStore, handleLogout } = useAppLayout();
</script>

<template>
  <div class="grid min-h-screen grid-cols-1 bg-[#fbfcfd] md:grid-cols-[210px_1fr]">
    <aside class="border-r border-slate-200 bg-white px-3 py-4">
      <h2 class="flex items-center gap-2 px-2 text-[28px] font-black leading-none tracking-tight">
        <span class="grid h-7 w-7 place-items-center rounded-lg bg-brand-600 text-white"><AppIcon :path="appNavItems[1].icon" :size="16" /></span>
        Аптечка+
      </h2>
      <nav class="mt-5 grid gap-0.5 text-[15px]">
        <RouterLink
          v-for="item in appNavItems"
          :key="item.to"
          :to="item.to"
          class="flex items-center gap-2 rounded-lg px-3 py-2.5 text-slate-500 transition-colors hover:bg-slate-100"
          active-class="bg-emerald-50 font-semibold text-emerald-700"
        >
          <AppIcon :path="item.icon" :size="18" />
          {{ item.label }}
        </RouterLink>
      </nav>
    </aside>
    <main class="p-4 md:p-5">
      <div class="mx-auto w-full max-w-[1280px]">
        <header class="mb-3 flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2">
          <p class="truncate text-sm text-slate-600">Здравствуйте, {{ authStore.user?.email }}</p>
          <UserProfileMenu :user="authStore.user" @logout="handleLogout" />
        </header>
        <RouterView />
      </div>
    </main>
  </div>
</template>

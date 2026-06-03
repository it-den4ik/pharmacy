<script setup lang="ts">
import { useRouter } from "vue-router";
import { mdiHomeOutline, mdiPill } from "@mdi/js";
import { useAuthStore } from "@/stores/auth";
import AppIcon from "@/components/AppIcon.vue";
import UserProfileMenu from "@/components/UserProfileMenu.vue";

const router = useRouter();
const authStore = useAuthStore();

async function handleLogout() {
  await authStore.signOut();
  await router.push("/login");
}
</script>

<template>
  <div class="min-h-screen bg-[#fbfcfd]">
    <header class="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3">
      <h2 class="flex items-center gap-2 text-xl font-black leading-none tracking-tight text-slate-900">
        <span class="grid h-7 w-7 place-items-center rounded-lg bg-brand-600 text-white"><AppIcon :path="mdiPill" :size="16" /></span>
        Аптечка+
      </h2>
      <UserProfileMenu :user="authStore.user" @logout="handleLogout" />
    </header>

    <main class="p-4 pb-24">
      <div class="mx-auto w-full max-w-[1280px]">
        <RouterView />
      </div>
    </main>

    <nav
      class="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1.5 backdrop-blur"
      aria-label="Основная навигация"
    >
      <div class="mx-auto grid max-w-lg grid-cols-2 gap-1">
        <RouterLink
          to="/app/dashboard"
          class="flex flex-col items-center gap-0.5 rounded-lg px-2 py-2 text-[11px] font-medium text-slate-500 transition-colors"
          active-class="bg-emerald-50 text-emerald-700"
        >
          <AppIcon :path="mdiHomeOutline" :size="22" />
          Главная
        </RouterLink>
        <RouterLink
          to="/app/medications"
          class="flex flex-col items-center gap-0.5 rounded-lg px-2 py-2 text-[11px] font-medium text-slate-500 transition-colors"
          active-class="bg-emerald-50 text-emerald-700"
        >
          <AppIcon :path="mdiPill" :size="22" />
          Лекарства
        </RouterLink>
      </div>
    </nav>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { mdiChevronDown } from "@mdi/js";
import { DropdownMenuContent, DropdownMenuItem, DropdownMenuPortal, DropdownMenuRoot, DropdownMenuTrigger } from "reka-ui";
import type { UserPublic } from "@/types";
import AppIcon from "@/components/AppIcon.vue";

const props = defineProps<{
  user: UserPublic | null;
}>();

const emit = defineEmits<{
  logout: [];
}>();

const displayName = computed(() => {
  if (!props.user) return "Профиль";
  return props.user.name?.trim() || props.user.email;
});

const subtitle = computed(() => "Мой профиль");

const initials = computed(() => {
  const source = displayName.value.trim();
  if (!source) return "U";
  const chunks = source.split(/\s+/).filter(Boolean);
  if (chunks.length >= 2) return `${chunks[0][0]}${chunks[1][0]}`.toUpperCase();
  return source.slice(0, 2).toUpperCase();
});
</script>

<template>
  <DropdownMenuRoot>
    <DropdownMenuTrigger
      class="inline-flex items-center gap-3 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-slate-50 focus:outline-none"
    >
      <div class="grid h-10 w-10 place-items-center rounded-full bg-slate-200 text-sm font-semibold text-slate-700">
        {{ initials }}
      </div>
      <div class="hidden sm:block">
        <p class="text-base font-semibold leading-tight text-slate-800">{{ displayName }}</p>
        <p class="text-sm leading-tight text-slate-500">{{ subtitle }}</p>
      </div>
      <AppIcon :path="mdiChevronDown" :size="18" class="text-slate-400" />
    </DropdownMenuTrigger>
    <DropdownMenuPortal>
      <DropdownMenuContent
        class="z-50 min-w-[180px] rounded-lg border border-slate-200 bg-white p-1 shadow-lg"
        align="end"
        :side-offset="6"
      >
        <DropdownMenuItem
          class="flex cursor-pointer select-none items-center rounded-md px-3 py-2 text-sm text-slate-700 outline-none data-[highlighted]:bg-slate-100"
          @select="emit('logout')"
        >
          Выход
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { mdiBellOutline, mdiCellphoneArrowDown, mdiBellOffOutline } from "@mdi/js";
import AppIcon from "@/components/AppIcon.vue";
import { UiButton, UiCard } from "@/components/ui";
import {
  isIos,
  isStandalonePwa,
  isTestNotificationsEnabled,
  resumeTestNotificationsIfEnabled,
  startTestNotifications,
  stopTestNotifications,
  supportsNotifications,
} from "@/lib/pwa/notifications";

const permission = ref<NotificationPermission>("default");
const loading = ref(false);
const errorMessage = ref("");
const enabled = ref(false);
const standalone = ref(false);

const canNotify = computed(() => supportsNotifications());
const showIosInstallHint = computed(() => isIos() && !standalone.value);

onMounted(async () => {
  standalone.value = isStandalonePwa();
  if ("Notification" in window) {
    permission.value = Notification.permission;
  }
  enabled.value = isTestNotificationsEnabled();
  if (enabled.value) {
    await resumeTestNotificationsIfEnabled();
  }
});

async function handleStart() {
  errorMessage.value = "";
  loading.value = true;
  try {
    await startTestNotifications();
    enabled.value = true;
    permission.value = Notification.permission;
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : "Не удалось включить уведомления";
  } finally {
    loading.value = false;
  }
}

async function handleStop() {
  errorMessage.value = "";
  loading.value = true;
  try {
    await stopTestNotifications();
    enabled.value = false;
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : "Не удалось выключить уведомления";
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <UiCard class="rounded-xl p-4 md:p-5">
    <div class="flex items-start gap-3">
      <div class="inline-flex rounded-lg bg-emerald-50 p-2 text-emerald-600">
        <AppIcon :path="mdiCellphoneArrowDown" :size="22" />
      </div>
      <div class="min-w-0 flex-1">
        <h2 class="text-lg font-bold text-slate-900">Приложение на iPhone</h2>
        <p class="mt-1 text-sm text-slate-500">
          Добавьте «Аптечка+» на рабочий стол — сайт откроется как отдельное приложение без адресной строки.
        </p>
      </div>
    </div>

    <ol v-if="showIosInstallHint" class="mt-4 list-decimal space-y-2 pl-5 text-sm text-slate-600">
      <li>Откройте сайт в <strong>Safari</strong> (не во встроенном браузере Telegram и т.п.).</li>
      <li>Нажмите «Поделиться» <span class="text-slate-400">(квадрат со стрелкой)</span>.</li>
      <li>Выберите <strong>«На экран Домой»</strong> → «Добавить».</li>
      <li>Запускайте с иконки на рабочем столе.</li>
    </ol>

    <p v-else-if="standalone" class="mt-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
      Приложение установлено — вы в режиме «На экране Домой».
    </p>

    <div class="mt-5 border-t border-slate-100 pt-4">
      <div class="flex items-center gap-2">
        <AppIcon :path="mdiBellOutline" :size="20" class="text-amber-600" />
        <h3 class="font-semibold text-slate-900">Тест: уведомление раз в минуту</h3>
      </div>
      <p class="mt-1 text-sm text-slate-500">
        Для проверки напоминаний. Нужны HTTPS и разрешение на уведомления.
        На iPhone в фоне интервал может быть неточным — при открытом приложении срабатывает стабильнее.
      </p>

      <p v-if="!canNotify" class="mt-3 text-sm text-rose-600">Браузер не поддерживает уведомления.</p>

      <div v-else class="mt-3 flex flex-wrap gap-2">
        <UiButton :disabled="loading || enabled" @click="handleStart">
          Включить тест
        </UiButton>
        <UiButton variant="secondary" :disabled="loading || !enabled" class="gap-1" @click="handleStop">
          <AppIcon :path="mdiBellOffOutline" :size="16" />
          Выключить
        </UiButton>
      </div>

      <p v-if="enabled" class="mt-2 text-xs font-medium text-emerald-600">Тест активен · каждые 60 сек</p>
      <p v-if="permission === 'denied'" class="mt-2 text-xs text-rose-600">
        Уведомления запрещены. iOS: Настройки → Уведомления → Аптечка+ → разрешить.
      </p>
      <p v-if="errorMessage" class="mt-2 text-sm text-rose-600">{{ errorMessage }}</p>
    </div>
  </UiCard>
</template>

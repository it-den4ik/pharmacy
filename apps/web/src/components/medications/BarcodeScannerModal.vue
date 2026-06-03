<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, toRef, watch } from "vue";
import { Html5Qrcode } from "html5-qrcode";
import { useBodyScrollLock } from "@/composables/useBodyScrollLock";
import { UiButton, UiCard } from "@/components/ui";

const props = defineProps<{
  open: boolean;
}>();

useBodyScrollLock(toRef(props, "open"));

const emit = defineEmits<{
  close: [];
  scanned: [barcode: string];
}>();

const scannerElementId = "pharmacy-barcode-scanner";
const scannerRef = ref<HTMLDivElement | null>(null);
const errorMessage = ref("");
const scanner = ref<Html5Qrcode | null>(null);

async function startScanner() {
  await nextTick();
  const element = scannerRef.value;
  if (!element) {
    errorMessage.value = "Не удалось инициализировать сканер.";
    return;
  }

  errorMessage.value = "";
  await stopScanner();

  const instance = new Html5Qrcode(scannerElementId);
  scanner.value = instance;

  try {
    await instance.start(
      { facingMode: "environment" },
      { fps: 10, qrbox: { width: 260, height: 160 } },
      (decoded) => {
        const code = decoded.trim();
        if (code.length >= 8) {
          void stopScanner();
          emit("scanned", code);
        }
      },
      () => {},
    );
  } catch {
    errorMessage.value = "Не удалось открыть камеру. Разрешите доступ в настройках браузера.";
  }
}

async function stopScanner() {
  const instance = scanner.value;
  scanner.value = null;
  if (!instance) return;
  try {
    if (instance.isScanning) {
      await instance.stop();
    }
    instance.clear();
  } catch {
    // ignore cleanup errors
  }
}

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      void startScanner();
    } else {
      void stopScanner();
    }
  },
);

onBeforeUnmount(() => {
  void stopScanner();
});

function handleClose() {
  void stopScanner();
  emit("close");
}
</script>

<template>
  <Teleport to="body">
    <div v-if="props.open" class="fixed inset-0 z-[60] grid place-items-center bg-slate-900/50 p-4">
      <UiCard class="w-full max-w-md p-4">
        <div class="mb-3 flex items-center justify-between">
          <h3 class="text-lg font-bold text-slate-900">Сканировать штрихкод</h3>
          <UiButton variant="secondary" class="h-8 w-8 px-0" @click="handleClose">✕</UiButton>
        </div>
        <div :id="scannerElementId" ref="scannerRef" class="min-h-[240px] overflow-hidden rounded-xl bg-black" />
        <p class="mt-3 text-sm text-slate-500">Наведите камеру на штрихкод упаковки.</p>
        <p v-if="errorMessage" class="mt-2 text-sm text-rose-600">{{ errorMessage }}</p>
      </UiCard>
    </div>
  </Teleport>
</template>

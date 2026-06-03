import { nextTick, ref, watch, type Ref } from "vue";

const ANIMATION_MS = 300;

type Options = {
  open: Ref<boolean>;
  onClose: () => void;
  closeThreshold?: number;
  getCloseDistance?: () => number;
};

export function useBottomSheetDrag({
  open,
  onClose,
  closeThreshold = 96,
  getCloseDistance,
}: Options) {
  const dragOffset = ref(0);
  const isDragging = ref(false);
  const isClosing = ref(false);
  const isOpening = ref(false);

  let startY = 0;
  let startOffset = 0;

  function resetDrag() {
    dragOffset.value = 0;
    isDragging.value = false;
    isClosing.value = false;
    isOpening.value = false;
  }

  function resolveCloseDistance(): number {
    return getCloseDistance?.() ?? (typeof window !== "undefined" ? window.innerHeight : 800);
  }

  async function runOpenAnimation() {
    isOpening.value = true;
    dragOffset.value = typeof window !== "undefined" ? window.innerHeight : 800;

    await nextTick();
    dragOffset.value = resolveCloseDistance();

    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

    dragOffset.value = 0;
    window.setTimeout(() => {
      isOpening.value = false;
    }, ANIMATION_MS);
  }

  watch(
    open,
    (isOpen) => {
      if (!isOpen) {
        resetDrag();
        return;
      }
      void runOpenAnimation();
    },
    { immediate: true },
  );

  function onTouchStart(event: TouchEvent) {
    if (!open.value || isClosing.value || isOpening.value || event.touches.length !== 1) return;
    startY = event.touches[0].clientY;
    startOffset = dragOffset.value;
    isDragging.value = true;
  }

  function onTouchMove(event: TouchEvent) {
    if (!isDragging.value || event.touches.length !== 1) return;
    const delta = event.touches[0].clientY - startY;
    if (delta > 0) {
      dragOffset.value = startOffset + delta;
      event.preventDefault();
    }
  }

  function animateClose() {
    if (isClosing.value || isOpening.value) return;
    isDragging.value = false;
    isClosing.value = true;
    dragOffset.value = resolveCloseDistance();
    window.setTimeout(() => {
      onClose();
      resetDrag();
    }, ANIMATION_MS);
  }

  function onTouchEnd() {
    if (!isDragging.value || isClosing.value || isOpening.value) return;
    isDragging.value = false;
    if (dragOffset.value >= closeThreshold) {
      animateClose();
      return;
    }
    dragOffset.value = 0;
  }

  return {
    dragOffset,
    isDragging,
    isClosing,
    isOpening,
    onTouchStart,
    onTouchMove,
    onTouchEnd,
    resetDrag,
    animateClose,
  };
}

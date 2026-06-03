import { onBeforeUnmount, toValue, watch, type MaybeRefOrGetter } from "vue";

let lockCount = 0;
let savedOverflow = "";
let savedPaddingRight = "";

function lockBodyScroll() {
  if (lockCount === 0) {
    savedOverflow = document.body.style.overflow;
    savedPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }
  }
  lockCount += 1;
}

function unlockBodyScroll() {
  if (lockCount === 0) return;
  lockCount -= 1;
  if (lockCount === 0) {
    document.body.style.overflow = savedOverflow;
    document.body.style.paddingRight = savedPaddingRight;
  }
}

/** Блокирует прокрутку страницы, пока открыта модалка. Поддерживает вложенные модалки. */
export function useBodyScrollLock(isOpen: MaybeRefOrGetter<boolean>) {
  watch(
    () => toValue(isOpen),
    (open) => {
      if (open) lockBodyScroll();
      else unlockBodyScroll();
    },
    { immediate: true },
  );

  onBeforeUnmount(() => {
    if (toValue(isOpen)) unlockBodyScroll();
  });
}

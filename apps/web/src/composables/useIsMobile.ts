import { onMounted, onUnmounted, ref } from "vue";

const MOBILE_MAX_WIDTH = 767;

function getIsMobile() {
  return window.matchMedia(`(max-width: ${MOBILE_MAX_WIDTH}px)`).matches;
}

export function useIsMobile() {
  const isMobile = ref(getIsMobile());

  function update() {
    isMobile.value = getIsMobile();
  }

  onMounted(() => {
    update();
    window.addEventListener("resize", update);
  });

  onUnmounted(() => {
    window.removeEventListener("resize", update);
  });

  return isMobile;
}

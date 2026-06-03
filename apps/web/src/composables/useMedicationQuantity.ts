import { computed, type Ref } from "vue";

type Emitters = {
  updateQuantity: (value: number) => void;
  updateInitialQuantity: (value: number) => void;
};

export function useMedicationQuantity(
  quantity: Ref<number>,
  initialQuantity: Ref<number>,
  emit: Emitters,
) {
  const quantityValue = computed({
    get: () => String(quantity.value),
    set: (value: string) => {
      const nextValue = Number(value);
      emit.updateQuantity(Number.isFinite(nextValue) ? Math.max(0, Math.floor(nextValue)) : 0);
    },
  });

  function updateInitialQuantity(value: string | number) {
    const parsed = Number(value);
    const nextInitial = Number.isFinite(parsed) ? Math.max(1, Math.floor(parsed)) : 1;
    emit.updateInitialQuantity(nextInitial);
    if (quantity.value > nextInitial) {
      emit.updateQuantity(nextInitial);
    }
  }

  function increaseQuantity() {
    emit.updateQuantity(quantity.value + 1);
  }

  function decreaseQuantity() {
    emit.updateQuantity(Math.max(0, quantity.value - 1));
  }

  return { quantityValue, updateInitialQuantity, increaseQuantity, decreaseQuantity };
}

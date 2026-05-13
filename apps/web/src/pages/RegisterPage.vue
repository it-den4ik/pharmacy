<script setup lang="ts">
import { reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { UiButton, UiCard, UiInput } from "@/components/ui";
import { useAuthStore } from "@/stores/auth";

const authStore = useAuthStore();
const router = useRouter();

const form = reactive({
  name: "",
  email: "",
  password: "",
  passwordConfirm: "",
  acceptedTerms: false,
});
const errors = reactive({
  name: "",
  email: "",
  password: "",
  passwordConfirm: "",
  acceptedTerms: "",
  common: "",
});
const loading = ref(false);

function validate() {
  errors.name = form.name.trim().length >= 2 ? "" : "Введите имя";
  errors.email = /\S+@\S+\.\S+/.test(form.email) ? "" : "Введите корректный email";
  errors.password = form.password.length >= 6 ? "" : "Пароль должен быть не короче 6 символов";
  errors.passwordConfirm = form.passwordConfirm === form.password ? "" : "Пароли не совпадают";
  errors.acceptedTerms = form.acceptedTerms ? "" : "Необходимо принять условия";
  return !Object.values(errors).some(Boolean);
}

async function submit() {
  errors.common = "";
  if (!validate()) return;
  try {
    loading.value = true;
    await authStore.signUp(form.name, form.email, form.password);
    await router.push("/app");
  } catch (error) {
    errors.common = error instanceof Error ? error.message : "Ошибка регистрации";
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <section class="grid min-h-screen place-items-center p-5">
    <UiCard class="w-full max-w-[460px] p-7">
      <h1 class="mb-5 text-2xl font-bold">Регистрация</h1>
      <form class="grid gap-3" @submit.prevent="submit">
        <UiInput v-model="form.name" label="Имя" autocomplete="name" />
        <small class="text-sm text-red-600" v-if="errors.name">{{ errors.name }}</small>
        <UiInput v-model="form.email" label="Email" type="email" placeholder="you@email.com" autocomplete="email" />
        <small class="text-sm text-red-600" v-if="errors.email">{{ errors.email }}</small>
        <UiInput v-model="form.password" label="Пароль" type="password" autocomplete="new-password" />
        <small class="text-sm text-red-600" v-if="errors.password">{{ errors.password }}</small>
        <UiInput v-model="form.passwordConfirm" label="Подтверждение пароля" type="password" autocomplete="new-password" />
        <small class="text-sm text-red-600" v-if="errors.passwordConfirm">{{ errors.passwordConfirm }}</small>
        <label class="flex items-center gap-2 text-sm text-slate-700">
          <input v-model="form.acceptedTerms" type="checkbox" />
          Я принимаю условия использования сервиса
        </label>
        <small class="text-sm text-red-600" v-if="errors.acceptedTerms">{{ errors.acceptedTerms }}</small>
        <small class="text-sm text-red-600" v-if="errors.common">{{ errors.common }}</small>
        <UiButton type="submit" :disabled="loading">
          {{ loading ? "Создаем аккаунт..." : "Зарегистрироваться" }}
        </UiButton>
      </form>
      <p class="mt-4 text-sm text-slate-600">Уже есть аккаунт? <RouterLink to="/login">Войти</RouterLink></p>
    </UiCard>
  </section>
</template>

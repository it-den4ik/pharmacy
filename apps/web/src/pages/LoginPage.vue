<script setup lang="ts">
import { reactive, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { UiButton, UiCard, UiInput } from "@/components/ui";
import { useAuthStore } from "@/stores/auth";

const authStore = useAuthStore();
const router = useRouter();
const route = useRoute();

const form = reactive({ email: "", password: "" });
const errors = reactive({ email: "", password: "", common: "" });
const loading = ref(false);

function validate() {
  errors.email = /\S+@\S+\.\S+/.test(form.email) ? "" : "Введите корректный email";
  errors.password = form.password.length >= 6 ? "" : "Пароль должен быть не короче 6 символов";
  return !errors.email && !errors.password;
}

async function submit() {
  errors.common = "";
  if (!validate()) return;
  try {
    loading.value = true;
    await authStore.signIn(form.email, form.password);
    const redirect = typeof route.query.redirect === "string" ? route.query.redirect : "/app";
    await router.push(redirect);
  } catch (error) {
    errors.common = error instanceof Error ? error.message : "Ошибка авторизации";
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <section class="grid min-h-screen place-items-center p-5">
    <UiCard class="w-full max-w-[460px] p-7">
      <h1 class="mb-5 text-2xl font-bold">Вход</h1>
      <form class="grid gap-3" @submit.prevent="submit">
        <UiInput v-model="form.email" label="Email" type="email" placeholder="you@email.com" autocomplete="email" />
        <small class="text-sm text-red-600" v-if="errors.email">{{ errors.email }}</small>
        <UiInput v-model="form.password" label="Пароль" type="password" autocomplete="current-password" />
        <small class="text-sm text-red-600" v-if="errors.password">{{ errors.password }}</small>
        <small class="text-sm text-red-600" v-if="errors.common">{{ errors.common }}</small>
        <UiButton type="submit" :disabled="loading">{{ loading ? "Входим..." : "Войти" }}</UiButton>
      </form>
      <p class="mt-4 text-sm text-slate-600">Нет аккаунта? <RouterLink to="/register">Зарегистрироваться</RouterLink></p>
    </UiCard>
  </section>
</template>

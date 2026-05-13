import { computed, ref } from "vue";
import { defineStore } from "pinia";
import type { UserPublic } from "@/types";
import * as authApi from "@/api/auth";

export const useAuthStore = defineStore("auth", () => {
  const user = ref<UserPublic | null>(null);
  const initialized = ref(false);

  const isAuthenticated = computed(() => user.value !== null);

  async function bootstrap() {
    try {
      const response = await authApi.me();
      user.value = response.user;
    } catch {
      user.value = null;
    } finally {
      initialized.value = true;
    }
  }

  async function signIn(email: string, password: string) {
    const response = await authApi.login({ email, password });
    user.value = response.user;
  }

  async function signUp(name: string, email: string, password: string) {
    const response = await authApi.register({ name, email, password });
    user.value = response.user;
  }

  async function signOut() {
    await authApi.logout();
    user.value = null;
  }

  return {
    user,
    initialized,
    isAuthenticated,
    bootstrap,
    signIn,
    signUp,
    signOut,
  };
});

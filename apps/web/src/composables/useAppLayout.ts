import { useRouter } from "vue-router";
import { mdiHomeOutline, mdiPill } from "@mdi/js";
import { useAuthStore } from "@/stores/auth";

export type AppNavItem = {
  to: string;
  label: string;
  icon: string;
  mobileLabel?: string;
};

export const appNavItems: AppNavItem[] = [
  { to: "/app/dashboard", label: "Главная", icon: mdiHomeOutline },
  { to: "/app/medications", label: "Мои лекарства", icon: mdiPill, mobileLabel: "Лекарства" },
];

export function useAppLayout() {
  const router = useRouter();
  const authStore = useAuthStore();

  async function handleLogout() {
    await authStore.signOut();
    await router.push("/login");
  }

  return { authStore, handleLogout };
}

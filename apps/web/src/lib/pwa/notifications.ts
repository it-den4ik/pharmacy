const SW_URL = "/sw.js";
const STORAGE_KEY = "pharmacy:test-notifications";

let foregroundTimerId: number | null = null;

export function isStandalonePwa(): boolean {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    ("standalone" in navigator && Boolean((navigator as Navigator & { standalone?: boolean }).standalone))
  );
}

export function isIos(): boolean {
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

export function supportsNotifications(): boolean {
  return "Notification" in window && "serviceWorker" in navigator;
}

export function isTestNotificationsEnabled(): boolean {
  return localStorage.getItem(STORAGE_KEY) === "1";
}

export async function registerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (!("serviceWorker" in navigator)) return null;
  try {
    return await navigator.serviceWorker.register(SW_URL, { scope: "/" });
  } catch {
    return null;
  }
}

async function getReadyRegistration(): Promise<ServiceWorkerRegistration> {
  const existing = await navigator.serviceWorker.getRegistration("/");
  if (existing) return existing;
  const registered = await registerServiceWorker();
  if (!registered) throw new Error("Service Worker недоступен");
  return registered;
}

function postToWorker(registration: ServiceWorkerRegistration, message: { type: string }) {
  const target = registration.active ?? registration.waiting ?? registration.installing;
  target?.postMessage(message);
}

function showForegroundNotification() {
  if (Notification.permission !== "granted") return;
  const now = new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
  try {
    new Notification("Аптечка+ · тест", {
      body: `Напоминание в ${now}. (приложение открыто)`,
      tag: "pharmacy-test-minute-fg",
      icon: "/pwa-icon.svg",
    });
  } catch {
    // iOS может требовать только SW — игнорируем
  }
}

function startForegroundFallback() {
  stopForegroundFallback();
  showForegroundNotification();
  foregroundTimerId = window.setInterval(showForegroundNotification, 60_000);
}

function stopForegroundFallback() {
  if (foregroundTimerId !== null) {
    window.clearInterval(foregroundTimerId);
    foregroundTimerId = null;
  }
}

export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!supportsNotifications()) return "denied";
  if (Notification.permission === "granted") return "granted";
  if (Notification.permission === "denied") return "denied";
  return Notification.requestPermission();
}

export async function startTestNotifications(): Promise<void> {
  if (!supportsNotifications()) {
    throw new Error("Уведомления не поддерживаются в этом браузере.");
  }

  const permission = await requestNotificationPermission();
  if (permission !== "granted") {
    throw new Error("Разрешите уведомления в настройках браузера.");
  }

  await registerServiceWorker();
  const registration = await getReadyRegistration();
  await navigator.serviceWorker.ready;

  postToWorker(registration, { type: "START_TEST_NOTIFICATIONS" });
  startForegroundFallback();
  localStorage.setItem(STORAGE_KEY, "1");
}

export async function stopTestNotifications(): Promise<void> {
  stopForegroundFallback();
  localStorage.removeItem(STORAGE_KEY);

  if ("serviceWorker" in navigator) {
    const registration = await navigator.serviceWorker.getRegistration("/");
    if (registration) {
      postToWorker(registration, { type: "STOP_TEST_NOTIFICATIONS" });
    }
  }
}

export async function resumeTestNotificationsIfEnabled(): Promise<void> {
  if (!isTestNotificationsEnabled() || Notification.permission !== "granted") return;
  try {
    await registerServiceWorker();
    const registration = await getReadyRegistration();
    await navigator.serviceWorker.ready;
    postToWorker(registration, { type: "START_TEST_NOTIFICATIONS" });
    startForegroundFallback();
  } catch {
    localStorage.removeItem(STORAGE_KEY);
  }
}

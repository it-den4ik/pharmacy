/* Service worker: тестовые локальные уведомления раз в минуту */

const NOTIFICATION_TAG = "pharmacy-test-minute";

let timerId = null;

function showTestNotification() {
  const now = new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
  return self.registration.showNotification("Аптечка+ · тест", {
    body: `Напоминание в ${now}. Проверка уведомлений.`,
    tag: NOTIFICATION_TAG,
    renotify: true,
    icon: "/pwa-icon.svg",
    badge: "/pwa-icon.svg",
    data: { type: "test-minute" },
  });
}

function startTimer() {
  stopTimer();
  void showTestNotification();
  timerId = setInterval(() => {
    void showTestNotification();
  }, 60_000);
}

function stopTimer() {
  if (timerId !== null) {
    clearInterval(timerId);
    timerId = null;
  }
}

self.addEventListener("message", (event) => {
  const type = event.data?.type;
  if (type === "START_TEST_NOTIFICATIONS") {
    startTimer();
    event.source?.postMessage?.({ type: "TEST_NOTIFICATIONS_STARTED" });
  }
  if (type === "STOP_TEST_NOTIFICATIONS") {
    stopTimer();
    event.source?.postMessage?.({ type: "TEST_NOTIFICATIONS_STOPPED" });
  }
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
      const target = clients.find((c) => c.url.includes(self.registration.scope)) ?? clients[0];
      if (target) {
        return target.focus();
      }
      return self.clients.openWindow("/app/medications");
    }),
  );
});

self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

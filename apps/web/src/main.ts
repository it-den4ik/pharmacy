import { createApp } from "vue";
import { createPinia } from "pinia";
import App from "./App.vue";
import router from "./router";
import { registerServiceWorker, resumeTestNotificationsIfEnabled } from "@/lib/pwa/notifications";
import "./styles.css";

const app = createApp(App);

app.use(createPinia());
app.use(router);
app.mount("#app");

void registerServiceWorker().then(() => resumeTestNotificationsIfEnabled());

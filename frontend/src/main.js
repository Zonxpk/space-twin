import "./assets/main.css";

import { createSSRApp } from "vue";
import { createWebHistory } from "vue-router";
import { VueQueryPlugin } from "@tanstack/vue-query";
import VueKonva from "vue-konva";
import App from "./App.vue";
import { makeRouter } from "./router";

const router = makeRouter(createWebHistory(import.meta.env.BASE_URL));
const app = createSSRApp(App).use(router).use(VueKonva).use(VueQueryPlugin);
router.isReady().then(() => app.mount("#app"));

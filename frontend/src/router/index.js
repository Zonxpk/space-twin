import { createRouter, createWebHistory } from "vue-router";
import Landing from "../views/Landing.vue";
import DemoOnboarding from "../views/DemoOnboarding.vue";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      name: "home",
      component: Landing,
    },
    {
      path: "/demo",
      name: "demo",
      component: DemoOnboarding,
    },
    {
      path: "/:pathMatch(.*)*",
      redirect: "/",
    },
  ],
});

export default router;

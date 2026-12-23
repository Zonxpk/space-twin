import { createRouter } from "vue-router";
import Landing from "../views/Landing.vue";
import Demo from "../views/Demo.vue";
import Guide from "../views/Guide.vue";
import NotFound from "../views/NotFound.vue";
import { guides } from "../content/guides.js";
import { pageFor } from "../seo.js";

export function makeRouter(history) {
  const router = createRouter({
    history,
    routes: [
      { path: "/", component: Landing },
      { path: "/demo", component: Demo },
      ...guides.map((guide) => ({ path: guide.path, component: Guide })),
      { path: "/:pathMatch(.*)*", component: NotFound },
    ],
    scrollBehavior: (to, from, saved) => saved ?? { top: 0 },
  });
  router.afterEach((to) => {
    if (typeof document === "undefined") return;
    const page = pageFor(to.path);
    document.title = page.title;
    document.documentElement.lang = page.lang;
  });
  return router;
}

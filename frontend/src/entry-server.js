import { createSSRApp } from "vue";
import { createMemoryHistory } from "vue-router";
import { renderToString } from "vue/server-renderer";
import App from "./App.vue";
import { makeRouter } from "./router";

export { headTags, missing, pages, robots, sitemap } from "./seo.js";

export async function render(path) {
  const router = makeRouter(createMemoryHistory());
  await router.push(path);
  await router.isReady();
  return renderToString(createSSRApp(App).use(router));
}

// Writes each page's real HTML into dist/, so crawlers and link previews don't see an empty shell.
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "vite";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const temp = join(root, "node_modules/.prerender");

await build({
  root,
  logLevel: "error",
  build: { ssr: "src/entry-server.js", outDir: temp, emptyOutDir: true, copyPublicDir: false },
});

try {
  const site = await import(pathToFileURL(join(temp, "entry-server.js")));
  const shell = readFileSync(join(dist, "index.html"), "utf8");
  const css = readdirSync(join(dist, "assets")).filter((f) => f.endsWith(".css")).map((f) => readFileSync(join(dist, "assets", f), "utf8")).join("");
  for (const part of ["<title>", '<div id="app"></div>', '<html lang="en">']) {
    if (!shell.includes(part)) throw new Error(`index.html no longer contains ${part}`);
  }

  const write = async (page, path, file) => {
    const body = await site.render(path);
    for (const [id] of body.matchAll(/data-v-[0-9a-f]{8}/g)) {
      if (!css.includes(id)) throw new Error(`${path} would load unstyled: ${id} is not in the built CSS`);
    }
    const html = shell
      .replace('<html lang="en">', () => `<html lang="${page.lang}">`)
      .replace(/<title>.*?<\/title>/, () => site.headTags(page))
      .replace('<div id="app"></div>', () => `<div id="app">${body}</div>`);
    mkdirSync(dirname(join(dist, file)), { recursive: true });
    writeFileSync(join(dist, file), html);
  };

  for (const page of site.pages) await write(page, page.path, page.path === "/" ? "index.html" : `${page.path.slice(1)}.html`);
  await write(site.missing, "/404", "404.html");
  writeFileSync(join(dist, "sitemap.xml"), site.sitemap());
  writeFileSync(join(dist, "robots.txt"), site.robots());
  console.log(`prerendered ${site.pages.length} pages`);
} finally {
  rmSync(temp, { recursive: true, force: true });
}

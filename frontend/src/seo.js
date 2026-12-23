import { guides } from "./content/guides.js";

export const SITE = "https://space-twin.vercel.app";
// Chat apps keep a picture by its address, so raise the number whenever og.png changes.
const SHARE = `${SITE}/og.png?v=2`;
const author = { "@type": "Person", name: "Pakawat Smutkun", url: "https://zonxpk.github.io/" };

const describe = (page, extra) => ({
  "@context": "https://schema.org",
  name: page.heading,
  description: page.description,
  url: SITE + page.path,
  author,
  ...extra,
});

const home = {
  path: "/",
  lang: "en",
  title: "Space Twin: find unbilled rent in your floor plan",
  description: "Space Twin measures every shop on a scanned mall plan and checks it against the rent roll. Try it on three sample malls, with no sign-up.",
  heading: "Space Twin",
};
const demo = {
  path: "/demo",
  lang: "en",
  title: "Check a floor plan against a rent roll: free demo | Space Twin",
  description: "Watch OCR and computer vision read a scanned mall plan, then settle area differences, vacant units and lease ends yourself. Free, no sign-up.",
  heading: "Space Twin floor plan and rent roll demo",
};

export const pages = [
  { ...home, schema: describe(home, { "@type": "WebSite" }) },
  {
    ...demo,
    schema: describe(demo, {
      "@type": "WebApplication",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Any",
      isAccessibleForFree: true,
    }),
  },
  ...guides.map((guide) => ({
    ...guide,
    schema: describe(guide, { "@type": "Article", headline: guide.heading, inLanguage: guide.lang, image: `${SHARE}` }),
  })),
];

export const missing = { path: null, lang: "en", title: "Page not found | Space Twin", description: "This page doesn’t exist." };
export const pageFor = (path) => pages.find((p) => p.path === path) ?? missing;

const escape = (s) => s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");

export function headTags(page) {
  const title = `<title>${escape(page.title)}</title>`;
  if (!page.path) return `${title}\n    <meta name="robots" content="noindex">`;
  const url = SITE + page.path;
  const alternate = pages.find((p) => p.path === page.alternate);
  return [
    title,
    `<meta name="description" content="${escape(page.description)}">`,
    `<link rel="canonical" href="${url}">`,
    ...(alternate ? [page, alternate].map((p) => `<link rel="alternate" hreflang="${p.lang}" href="${SITE}${p.path}">`) : []),
    `<meta property="og:type" content="${page.schema["@type"] === "Article" ? "article" : "website"}">`,
    `<meta property="og:site_name" content="Space Twin">`,
    `<meta property="og:title" content="${escape(page.title)}">`,
    `<meta property="og:description" content="${escape(page.description)}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:image" content="${SHARE}">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta property="og:image:alt" content="A mall floor plan in Space Twin with one shop measured larger than it is billed">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<script type="application/ld+json">${JSON.stringify(page.schema).replaceAll("<", "\\u003c")}</script>`,
  ].join("\n    ");
}

export const sitemap = () =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages
    .map((p) => `  <url><loc>${SITE}${p.path}</loc></url>`)
    .join("\n")}\n</urlset>\n`;

export const robots = () => `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`;

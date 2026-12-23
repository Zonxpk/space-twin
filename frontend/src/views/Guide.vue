<script setup>
import { computed } from "vue";
import { RouterLink, useRoute } from "vue-router";
import SiteFooter from "../components/SiteFooter.vue";
import { samples } from "../demo/samples.js";
import { guides } from "../content/guides.js";

const route = useRoute();
const guide = computed(() => guides.find((g) => g.path === route.path) ?? guides[0]);
const thai = computed(() => guide.value.lang === "th");
const pct = (n) => `${(n * 100).toFixed(1)}%`;
const quality = samples.map(({ name, quality: q }) => [name, q.units, `${q.labelsReadExactly} of ${q.units}`, pct(q.meanIou), pct(q.maxAreaError)]);
const rowsOf = (table) => (table.rows === "quality" ? quality : table.rows);
</script>

<template>
  <div class="guide" :lang="guide.lang">
    <header class="bar">
      <RouterLink class="brand" to="/">Space Twin</RouterLink>
      <RouterLink v-if="guide.alternate" :to="guide.alternate" :lang="thai ? 'en' : 'th'">{{ thai ? "English" : "ภาษาไทย" }}</RouterLink>
      <RouterLink class="solid" to="/demo">{{ thai ? "ลองเดโม" : "Try the demo" }}</RouterLink>
    </header>
    <main>
      <article>
        <h1>{{ guide.heading }}</h1>
        <p class="intro">{{ guide.intro }}</p>
        <section v-for="s in guide.sections" :key="s.heading">
          <h2>{{ s.heading }}</h2>
          <p v-for="p in s.body" :key="p" v-html="p" />
          <ol v-if="s.steps"><li v-for="step in s.steps" :key="step" v-html="step" /></ol>
          <div v-if="s.table" class="scroll" tabindex="0" role="region" :aria-label="s.heading">
            <table>
              <thead><tr><th v-for="h in s.table.head" :key="h" scope="col">{{ h }}</th></tr></thead>
              <tbody><tr v-for="row in rowsOf(s.table)" :key="row[0]"><td v-for="(cell, i) in row" :key="i">{{ cell }}</td></tr></tbody>
            </table>
          </div>
          <p v-for="p in s.after" :key="p" v-html="p" />
        </section>
        <aside>
          <h2>{{ thai ? "ลองตรวจด้วยตัวเอง" : "Try it on a sample mall" }}</h2>
          <p>{{ thai ? "ห้างสมมติสามแห่ง ไม่ต้องสมัคร ไม่ต้องอัปโหลดไฟล์" : "Three invented floors. No sign-up and nothing to upload." }}</p>
          <RouterLink class="solid" to="/demo">{{ thai ? "ลองเดโม" : "Try the demo" }}</RouterLink>
        </aside>
      </article>
    </main>
    <SiteFooter />
  </div>
</template>

<style scoped>
.guide { background: #fff; color: #0b0b0f; font: 400 18px/1.65 Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans Thai", Thonburi, sans-serif; }
.bar { display: flex; align-items: center; gap: 24px; height: 60px; padding: 0 24px; border-bottom: 1px solid rgba(20, 20, 24, 0.12); font-size: 15px; }
.bar a { color: inherit; text-decoration: none; }
.brand { margin-right: auto; font-weight: 600; }
.guide .solid { padding: 9px 18px; border-radius: 999px; background: #0b0b0f; color: #fff; font-weight: 600; text-decoration: none; }
.solid:hover { background: #2a2a31; }
article { max-width: 720px; margin: 0 auto; padding: 72px 24px 96px; }
h1, h2, p, ol { margin: 0; }
h1 { font-size: clamp(34px, 5.4vw, 52px); line-height: 1.08; font-weight: 600; letter-spacing: -0.032em; text-wrap: balance; }
[lang="th"] h1, [lang="th"] h2 { letter-spacing: 0; line-height: 1.35; }
.intro { margin-top: 24px; font-size: 21px; line-height: 1.55; color: #4c4c52; }
section { margin-top: 56px; display: grid; gap: 16px; }
h2 { font-size: 27px; line-height: 1.2; font-weight: 600; letter-spacing: -0.022em; }
ol { padding-left: 1.4em; display: grid; gap: 12px; }
article :deep(a:not(.solid)) { color: #4a55b8; text-underline-offset: 3px; }
.scroll { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; font-size: 16px; line-height: 1.45; }
th { font-weight: 600; text-align: left; }
th, td { padding: 12px 16px 12px 0; border-bottom: 1px solid rgba(20, 20, 24, 0.12); vertical-align: top; min-width: 104px; }
aside { margin-top: 72px; padding: 32px; border-radius: 20px; background: #f5f5f7; display: grid; gap: 12px; justify-items: start; }
aside .solid { margin-top: 8px; font-size: 16px; }
:is(a, .scroll):focus-visible { outline: 3px solid #4a55b8; outline-offset: 3px; border-radius: 6px; }
</style>

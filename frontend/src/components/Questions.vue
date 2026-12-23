<script setup>
const QUESTIONS = [
  ["Is this a real mall?", "No. The malls, tenants and rents are invented. The scans were drawn for this demo and then worn down on purpose, so the software has something hard to read."],
  ["How does it measure a shop?", "It traces the walls on the scan. One length you already know sets the scale, and each shop’s area follows from that."],
  ["What if a shop label cannot be read?", "It looks for the rent roll row whose area fits, and suggests a match. A person confirms it."],
  ["Does it change a bill?", "No. It shows where the plan and the bill disagree. Only the lease can say which one is right."],
  ["Can I use my own floor plan?", "Not here. This page has three saved samples, and nothing is uploaded."],
  ["Is it for sale?", "No. Space Twin is a prototype."],
];
</script>

<template>
  <section class="questions" aria-labelledby="questions-title">
    <h2 id="questions-title">Fair questions.</h2>
    <div>
      <details v-for="([question, answer], i) in QUESTIONS" :key="question" name="questions" :open="i === 0">
        <summary>{{ question }}</summary>
        <p>{{ answer }}</p>
      </details>
    </div>
  </section>
</template>

<style scoped>
.questions { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); gap: 32px; max-width: 1280px; box-sizing: border-box; margin: 0 auto; padding: 110px 32px 120px; color: #17172b; }
h2 { margin: 0; font-size: clamp(36px, 4.6vw, 64px); line-height: 1; font-weight: 600; letter-spacing: -0.042em; color: #0b0b0f; }
details { border-bottom: 1px solid rgba(23, 23, 43, 0.14); }
summary { display: flex; align-items: center; justify-content: space-between; gap: 20px; min-height: 66px; font-size: 20px; line-height: 1.25; font-weight: 600; letter-spacing: -0.022em; list-style: none; cursor: pointer; }
summary::-webkit-details-marker { display: none; }
summary::after { content: ""; flex: none; width: 11px; height: 11px; margin: -5px 5px 0 0; border: solid #17172b; border-width: 0 2.5px 2.5px 0; transform: rotate(45deg); transition: transform 200ms ease; }
details[open] summary::after { margin-top: 6px; transform: rotate(225deg); }
summary:hover { color: #2340d8; }
summary:focus-visible { outline: 3px solid #2b4dff; outline-offset: 2px; border-radius: 8px; }
p { max-width: 58ch; margin: 0; padding: 0 40px 24px 0; font-size: 17px; line-height: 1.5; color: #45455a; }
@media (max-width: 860px) { .questions { grid-template-columns: minmax(0, 1fr); gap: 20px; padding: 72px 16px 80px; } summary { font-size: 18px; } }
@media (max-width: 700px) {
  .questions { padding: var(--phone-above) var(--phone-gutter) 0; }
  h2 { font: var(--phone-head); letter-spacing: -0.03em; }
}
@media (prefers-reduced-motion: reduce) { summary::after { transition: none; } }
</style>

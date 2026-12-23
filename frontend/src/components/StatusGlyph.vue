<script setup>
defineProps({ status: { type: String, required: true } });
</script>

<template>
  <g class="glyph" :class="status">
    <path class="drop" d="M-31 31V0A31 31 0 1 1 0 31Z" />
    <text v-if="status === 'check'" y="12">?</text>
    <path v-else-if="status === 'doing'" class="ink" d="M-9 -14L15 0L-9 14Z" />
    <path v-else-if="status === 'waiting'" class="ink" d="M-11 -13H-3V13H-11ZM3 -13H11V13H3Z" />
    <path v-else class="tick" d="M-13 1L-4 10L13 -9" />
  </g>
</template>

<style scoped>
.drop { fill: #17172b; stroke: #fff; stroke-width: 4; transition: fill 260ms ease; }
text { fill: #fff; font-size: 34px; font-weight: 700; text-anchor: middle; }
.ink { fill: #17172b; }
.tick { fill: none; stroke: #fff; stroke-width: 7; stroke-linecap: round; stroke-linejoin: round; }
.doing .drop { fill: #ffc21a; stroke: #17172b; }
.waiting .drop { fill: #fff; stroke: #17172b; stroke-width: 5; }
.done .drop { fill: #0b7a53; }
@media (prefers-reduced-motion: reduce) { .drop { transition: none; } }
</style>

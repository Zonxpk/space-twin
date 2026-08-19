<script setup>
defineProps({
  caption: { type: String, default: "" },
  tone: { type: String, default: "pdf" },
});
</script>

<template>
  <figure class="fig">
    <div class="chrome">
      <span class="mark" aria-hidden="true"><i /><i /><i /></span>
      <strong>Space Twin</strong>
      <span class="mode">Spatial canvas</span>
    </div>
    <div class="canvas">
      <svg viewBox="0 0 440 280" class="plan" :class="tone" role="img" aria-label="Illustrated Space Twin floorplan state">
        <rect class="sheet" x="8" y="8" width="424" height="264" rx="5" />
        <path class="wall" d="M8 128 H348 M8 152 H348 M336 8 V272" />
        <rect class="u a" x="36" y="36" width="118" height="86" rx="2" />
        <rect class="u b" x="162" y="36" width="96" height="86" rx="2" />
        <rect class="u c" x="266" y="36" width="70" height="86" rx="2" />
        <rect class="u d" x="36" y="156" width="152" height="96" rx="2" />
        <rect class="u e" x="196" y="156" width="140" height="96" rx="2" />
        <rect class="u f" x="348" y="36" width="72" height="216" rx="2" />
        <text class="lab" x="44" y="56">Uniqlo</text>
        <text class="lab" x="170" y="56">Zara</text>
        <text class="lab" x="274" y="56">Vacant</text>
        <text class="lab" x="44" y="176">Sephora</text>
        <text class="lab" x="204" y="176">Food court</text>
        <text class="lab" x="356" y="56">Core</text>
        <circle v-if="tone === 'live'" class="pulse" cx="112" cy="204" r="5" />
      </svg>
      <span v-if="tone !== 'pdf'" class="canvas-badge">{{ tone === 'live' ? 'Live' : tone === 'vacant' ? 'Vacancy visible' : 'Spaces labeled' }}</span>
    </div>
    <figcaption v-if="caption" class="cap">{{ caption }}</figcaption>
  </figure>
</template>

<style scoped>
.fig {
  margin: 0;
  overflow: hidden;
  border: 1px solid rgba(20, 20, 24, 0.1);
  border-radius: 24px;
  background: #ffffff;
  box-shadow: 0 34px 90px rgba(26, 26, 32, 0.1);
}

.chrome {
  display: flex;
  height: 46px;
  padding: 0 15px;
  gap: 9px;
  align-items: center;
  border-bottom: 1px solid rgba(20, 20, 24, 0.08);
  color: #77787f;
  font-size: 10px;
}

.chrome strong {
  color: #34353a;
  font-weight: 600;
}

.chrome .mode {
  margin-left: auto;
  color: #a3a4aa;
}

.mark {
  display: flex;
  gap: 4px;
}

.mark i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #d4d4d8;
}

.canvas {
  position: relative;
  padding: 18px;
  background: #f4f4f6;
}

.plan {
  display: block;
  width: 100%;
  height: auto;
  filter: drop-shadow(0 10px 20px rgba(25, 25, 30, 0.05));
}

.sheet {
  fill: #ffffff;
  stroke: #d5d6da;
}

.wall {
  fill: none;
  stroke: #c9cad0;
  stroke-width: 1.1;
}

.u {
  stroke-width: 1.2;
  transition: opacity 300ms ease, fill 300ms ease, stroke 300ms ease;
}

.pdf .u {
  fill: #f6f6f7;
  stroke: #d0d1d5;
}

.pdf .lab {
  opacity: 0;
}

.labels .a,
.live .a,
.vacant .a {
  fill: #e8eafd;
  stroke: #707be1;
}

.labels .b,
.live .b,
.vacant .b {
  fill: #eef0f7;
  stroke: #a4a9c3;
}

.labels .c,
.live .c,
.vacant .c {
  fill: #ffffff;
  stroke: #9b9da6;
  stroke-dasharray: 4 4;
}

.labels .d,
.live .d,
.vacant .d {
  fill: #e3e6ff;
  stroke: #5e6ad2;
}

.labels .e,
.live .e,
.vacant .e {
  fill: #f0f1f6;
  stroke: #a9adbd;
}

.labels .f,
.live .f,
.vacant .f {
  fill: #f4f4f5;
  stroke: #c6c7cc;
}

.live .b,
.live .c,
.live .e,
.live .f,
.vacant .a,
.vacant .b,
.vacant .d,
.vacant .e,
.vacant .f {
  opacity: 0.34;
}

.lab {
  fill: #575960;
  font-size: 10px;
  font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  font-weight: 550;
  transition: opacity 300ms ease;
}

.labels .lab,
.live .lab,
.vacant .lab {
  opacity: 1;
}

.pulse {
  fill: #5e6ad2;
  stroke: #fff;
  stroke-width: 2;
  filter: drop-shadow(0 0 7px rgba(94, 106, 210, 0.6));
}

.canvas-badge {
  position: absolute;
  right: 28px;
  bottom: 28px;
  padding: 6px 8px;
  border: 1px solid rgba(20, 20, 24, 0.09);
  border-radius: 7px;
  background: rgba(255, 255, 255, 0.88);
  color: #6c6d73;
  font-size: 9px;
  font-weight: 600;
  backdrop-filter: blur(10px);
}

.cap {
  margin: 0;
  padding: 13px 15px 14px;
  border-top: 1px solid rgba(20, 20, 24, 0.08);
  color: #85868d;
  font-size: 11px;
}

@media (prefers-reduced-motion: reduce) {
  .u,
  .lab {
    transition: none;
  }
}
</style>

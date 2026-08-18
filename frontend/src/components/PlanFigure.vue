<script setup>
defineProps({
  caption: { type: String, default: "" },
  tone: { type: String, default: "pdf" },
});
</script>

<template>
  <figure class="fig">
    <div class="chrome">
      <i /><i /><i />
      <span>Space Twin</span>
    </div>
    <p v-if="caption" class="cap">{{ caption }}</p>
    <svg viewBox="0 0 440 280" class="plan" :class="tone" aria-hidden="true">
      <rect class="sheet" x="8" y="8" width="424" height="264" rx="2" />
      <path class="wall" d="M8 128 H348 M8 152 H348 M336 8 V272" />
      <rect class="u a" x="36" y="36" width="118" height="86" />
      <rect class="u b" x="162" y="36" width="96" height="86" />
      <rect class="u c" x="266" y="36" width="70" height="86" />
      <rect class="u d" x="36" y="156" width="152" height="96" />
      <rect class="u e" x="196" y="156" width="140" height="96" />
      <rect class="u f" x="348" y="36" width="72" height="216" />
      <text class="lab" x="44" y="56">Uniqlo</text>
      <text class="lab" x="170" y="56">Zara</text>
      <text class="lab" x="274" y="56">Vacant</text>
      <text class="lab" x="44" y="176">Sephora</text>
      <text class="lab" x="204" y="176">Food court</text>
      <text class="lab" x="356" y="56">Core</text>
    </svg>
  </figure>
</template>

<style scoped>
.fig {
  margin: 0;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 14px;
  background: #0c0d0f;
  box-shadow: 0 40px 80px rgba(0, 0, 0, 0.45);
}

.chrome {
  display: flex;
  align-items: center;
  gap: 6px;
  height: 36px;
  padding: 0 12px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  color: #6e737a;
  font-size: 12px;
}

.chrome i {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #2a2c31;
}

.cap {
  margin: 10px 12px 0;
  color: #8b9098;
  font-size: 12px;
}

.plan {
  display: block;
  width: 100%;
  height: auto;
}

.sheet {
  fill: #14161a;
  stroke: #2c3038;
}

.wall {
  fill: none;
  stroke: #3a3e46;
  stroke-width: 1.2;
}

.u {
  stroke-width: 1.2;
}

.pdf .u {
  fill: #1a1b1d;
  stroke: #4a4d54;
}

.pdf .lab {
  opacity: 0;
}

.labels .a,
.live .a,
.vacant .a {
  fill: #24305c;
  stroke: #5e6ad2;
}

.labels .b,
.live .b,
.vacant .b {
  fill: #1d2233;
  stroke: #3d4566;
}

.labels .c,
.live .c,
.vacant .c {
  fill: none;
  stroke: #3a3d44;
  stroke-dasharray: 3 3;
}

.labels .d,
.live .d,
.vacant .d {
  fill: #24305c;
  stroke: #5e6ad2;
}

.labels .e,
.live .e,
.vacant .e {
  fill: #1d2233;
  stroke: #3d4566;
}

.labels .f,
.live .f,
.vacant .f {
  fill: #191b1f;
  stroke: #3a3d44;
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
  opacity: 0.35;
}

.lab {
  fill: #d4d7de;
  font-size: 11px;
  font-family: Inter, sans-serif;
}

.pdf .lab {
  fill: transparent;
}

.labels .lab,
.live .lab,
.vacant .lab {
  opacity: 1;
}
</style>

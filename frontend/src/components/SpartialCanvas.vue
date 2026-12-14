<script setup>
import { computed } from "vue";

const props = defineProps({
  mode: { type: String, default: "ready" },
  interactive: { type: Boolean, default: false },
  selectedSpace: { type: String, default: "L3-07" },
});

const isSelected = (spaceId) => !props.interactive ? spaceId === "L3-07" : props.selectedSpace === spaceId;

const modeLabel = computed(() => {
  if (props.mode === "pdf") return "Source floorplan";
  if (props.mode === "crop") return "Geometry isolated";
  if (props.mode === "labels") return "Spaces resolved";
  if (props.mode === "live") return "Signals connected";
  return "Operational twin";
});
</script>

<template>
  <div class="spartial-canvas" :class="`mode-${mode}`" role="img" :aria-label="`Space Twin compact spatial canvas — ${modeLabel}`">
    <header class="compact-toolbar" aria-hidden="true">
      <span class="product"><i class="product-mark"></i><strong>Space Twin</strong></span>
      <span class="location"><strong>Riverside Workspace</strong><i>/</i>Level 03</span>
      <span class="state"><i></i>{{ modeLabel }}</span>
    </header>

    <div class="canvas-surface">
      <svg class="floorplan" viewBox="0 0 560 420" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        <polygon class="site" points="18,14 462,14 542,94 542,406 18,406" />
        <path class="walkway" d="M18 158h524v38H18z" />
        <path class="walkway" d="M248 196h48v210h-48z" />
        <path class="walkline" d="M26 177h508M272 200v198" />
        <circle class="void" cx="272" cy="177" r="13" />

        <g class="fixtures">
          <rect class="fixture" x="316" y="165" width="58" height="24" rx="2" />
          <path class="fixture-line" d="M324 165v24M332 165v24M340 165v24M348 165v24M356 165v24" />
          <rect class="space available" x="206" y="163" width="26" height="28" rx="2" />
          <text class="code" x="219" y="180">P-01</text>
          <rect class="space available" x="396" y="163" width="26" height="28" rx="2" />
          <text class="code" x="409" y="180">P-02</text>
          <text class="wayfind" x="24" y="152">NORTH WING</text>
          <text class="wayfind" transform="rotate(-90 278 300)" x="242" y="304">CENTRAL SPINE</text>
        </g>

        <g class="spaces">
          <rect class="space occupied anchor" x="18" y="14" width="140" height="144" />
          <text class="anchor-name" x="88" y="82">Open studio</text><text class="meta" x="88" y="94">L3-01 · 620 sqm</text>
          <rect class="space available" x="158" y="14" width="66" height="144" /><text class="code" x="191" y="82">L3-02</text><text class="space-name" x="191" y="93">Focus room</text>
          <rect class="space attention" x="224" y="14" width="58" height="144" /><path class="tick" d="M272 14h10v10z" /><text class="code" x="253" y="82">L3-03</text><text class="space-name" x="253" y="93">Meeting 3A</text>
          <rect class="space occupied" x="282" y="14" width="62" height="144" /><text class="code" x="313" y="82">L3-04</text><text class="space-name" x="313" y="93">Team room</text>
          <rect class="space occupied" x="344" y="14" width="66" height="144" /><text class="code" x="377" y="82">L3-05</text><text class="space-name" x="377" y="93">Studio B</text>
          <polygon class="space available" points="410,14 462,14 542,94 542,158 410,158" /><text class="code" x="478" y="112">L3-06</text><text class="space-name" x="478" y="123">Quiet zone</text>

          <rect class="space available" x="18" y="196" width="78" height="66" /><text class="code" x="57" y="226">L3-07A</text><text class="space-name" x="57" y="237">Focus pods</text>
          <rect :class="['space', 'occupied', { selected: isSelected('L3-07') }]" x="96" y="196" width="76" height="66" /><rect v-if="isSelected('L3-07')" class="select-halo" x="92.5" y="192.5" width="83" height="73" rx="2" /><text class="code" x="134" y="226">L3-07</text><text class="space-name" x="134" y="237">Project room</text>
          <rect class="space available" x="172" y="196" width="76" height="66" /><text class="code" x="210" y="226">L3-08</text><text class="available-note" x="210" y="237">Available</text>

          <rect class="space occupied anchor" x="18" y="262" width="230" height="144" /><text class="anchor-name" x="90" y="288">Team lounge</text><text class="meta" x="90" y="300">L3-09 · shared space</text>
          <path class="fixture-line" d="M26 316h68M26 344h68M26 372h68" />
          <circle v-for="(p, index) in [[132,330],[158,342],[132,360],[186,326],[212,344],[186,366],[216,380],[158,384]]" :key="index" class="seat" :cx="p[0]" :cy="p[1]" r="5" />

          <rect :class="['space', 'attention', { selected: isSelected('L3-10') }]" x="296" y="196" width="72" height="72" /><rect v-if="isSelected('L3-10')" class="select-halo" x="292.5" y="192.5" width="79" height="79" rx="2" /><path class="tick" d="M358 196h10v10z" /><text class="code" x="332" y="229">L3-10</text><text class="space-name" x="332" y="240">Ops room</text>
          <rect class="space available" x="296" y="268" width="72" height="68" /><text class="code" x="332" y="299">L3-11</text><text class="space-name" x="332" y="310">Storage</text>
          <rect class="service" x="296" y="336" width="72" height="70" rx="3" /><text class="meta" x="332" y="392">Lift · services</text>
          <rect :class="['space', 'occupied', { selected: isSelected('L3-12') }]" x="368" y="196" width="90" height="72" /><rect v-if="isSelected('L3-12')" class="select-halo" x="364.5" y="192.5" width="97" height="79" rx="2" /><text class="code" x="413" y="229">L3-12</text><text class="space-name" x="413" y="240">Workshop</text>
          <rect class="space available" x="458" y="196" width="84" height="72" /><text class="code" x="500" y="229">L3-13</text><text class="space-name" x="500" y="240">Meeting 3B</text>
          <rect class="space occupied anchor" x="368" y="268" width="174" height="138" /><text class="anchor-name" x="455" y="332">Collaboration lab</text><text class="meta" x="455" y="344">L3-14 · 480 sqm</text>
        </g>

        <g class="signal-nodes">
          <circle class="signal" cx="134" cy="220" r="5" /><circle class="signal-core" cx="134" cy="220" r="1.7" />
          <circle class="signal soft" cx="332" cy="223" r="5" /><circle class="signal-core attention-core" cx="332" cy="223" r="1.7" />
          <circle class="signal" cx="413" cy="223" r="5" /><circle class="signal-core" cx="413" cy="223" r="1.7" />
        </g>

        <g class="entrances"><path class="gate-line" d="M252 406v7M292 406v7M252 413h40M272 419v-4M258 406a10 10 0 0 1 10-10M286 406a10 10 0 0 0-10-10" /><text class="gate" x="272" y="390">MAIN ENTRY</text></g>
        <g v-if="isSelected('L3-07')" class="selection-tag"><rect class="tag" x="78" y="160" width="112" height="26" rx="5" /><polygon class="tag" points="128,186 140,186 134,193" /><text class="tag-text" x="134" y="171">Project room · L3-07</text><text class="tag-sub" x="134" y="181">6 people · live</text></g>
      </svg>

      <div v-if="mode === 'pdf'" class="pdf-layer" aria-hidden="true">
        <div class="pdf-page"><span>PDF</span><strong>Level 03 floorplan</strong><div class="pdf-lines"></div><div class="pdf-plan"></div></div>
      </div>
      <div v-if="mode === 'crop'" class="crop-layer" aria-hidden="true"><span>Geometry isolated</span><i></i></div>

      <div class="canvas-legend" aria-hidden="true">
        <span><i class="sw occupied"></i>Occupied</span>
        <span><i class="sw available"></i>Available</span>
        <span><i class="sw attention"></i>Attention</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.spartial-canvas{display:grid;width:100%;height:100%;min-height:0;grid-template-rows:32px minmax(0,1fr);overflow:hidden;background:#111318;color:#d7dbe5;font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;font-size:10px;line-height:1.3;font-variant-numeric:tabular-nums}
.compact-toolbar{display:grid;min-width:0;padding:0 10px;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:9px;border-bottom:1px solid rgba(255,255,255,.075);background:#171a21;color:#858d9d}
.product,.location,.state{display:flex;min-width:0;align-items:center;white-space:nowrap}.product{gap:6px;color:#f0f2f7}.product strong{font-size:8.5px;font-weight:730;letter-spacing:.015em}.product-mark{width:13px;height:13px;border-radius:4px;background:linear-gradient(145deg,#6679e5,#8b82df);box-shadow:inset 0 0 0 1px rgba(255,255,255,.16)}.location{overflow:hidden;gap:5px;font-size:7px}.location strong{overflow:hidden;color:#adb4c2;font-weight:600;text-overflow:ellipsis}.location i{color:#4d5565;font-style:normal}.state{justify-self:end;gap:5px;padding:2px 6px;border:1px solid rgba(255,255,255,.08);border-radius:999px;background:rgba(255,255,255,.035);color:#b7bfce;font-size:6.7px;font-weight:650}.state i{width:4px;height:4px;border-radius:50%;background:#8d97ff;box-shadow:0 0 0 3px rgba(110,124,239,.11)}
.canvas-surface{position:relative;min-width:0;min-height:0;padding:5px 6px 6px;overflow:hidden;background:linear-gradient(rgba(86,98,122,.12) 1px,transparent 1px),linear-gradient(90deg,rgba(86,98,122,.12) 1px,transparent 1px),#f7f9fb;background-size:14px 14px}.floorplan{display:block;width:100%;height:100%;transition:transform 800ms cubic-bezier(.22,1,.36,1),filter 600ms ease}.site{fill:#fff;stroke:#aebbc8;stroke-width:1.4}.walkway{fill:#eef2f6}.walkline{fill:none;stroke:#d3dce6;stroke-dasharray:3 4}.void{fill:#f8fafc;stroke:#c3ceda;stroke-dasharray:2.5 2.5}.fixture,.service{fill:#fff;stroke:#c3ceda}.fixture-line,.seat{fill:none;stroke:#c9d4de;stroke-width:.9}.space{stroke-width:1.15;transition:fill 600ms ease,stroke 600ms ease,opacity 450ms ease}.occupied{fill:#dfe6ff;stroke:#7789df}.available{fill:#f7f9fb;stroke:#a4b0bc}.attention{fill:#fff0d6;stroke:#d49b34}.selected{fill:#d5defe;stroke:#4f63d9;stroke-width:2}.select-halo{fill:none;stroke:rgba(79,99,217,.45);stroke-width:1.4}.tick{fill:#b7791f}.floorplan text{font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;transition:opacity 420ms ease}.code{fill:#2f4658;font-size:7.4px;font-weight:680;text-anchor:middle}.space-name{fill:#52657a;font-size:6.9px;font-weight:500;text-anchor:middle}.available-note{fill:#7d8fa1;font-size:6.6px;font-style:italic;text-anchor:middle}.anchor-name{fill:#29435a;font-size:8.6px;font-weight:680;text-anchor:middle}.meta{fill:#64788c;font-size:6.6px;text-anchor:middle}.wayfind{fill:#8a99ab;font-size:6.2px;font-weight:620;letter-spacing:.14em}.gate{fill:#4f63d9;font-size:6.8px;font-weight:700;letter-spacing:.08em;text-anchor:middle}.gate-line{fill:none;stroke:#7183e6;stroke-width:1.2}.tag{fill:#fff;stroke:#c8d3dd}.tag-text{fill:#29435a;font-size:7px;font-weight:650;text-anchor:middle}.tag-sub{fill:#64788c;font-size:6.4px;text-anchor:middle}.signal-nodes{opacity:0;transition:opacity 500ms ease}.signal{fill:none;stroke:#6578df;stroke-width:1.1}.signal.soft{stroke:#d49b34}.signal-core{fill:#6578df}.attention-core{fill:#d49b34}
.canvas-legend{position:absolute;right:8px;bottom:8px;display:flex;padding:4px 6px;gap:7px;border:1px solid rgba(31,41,55,.08);border-radius:7px;background:rgba(255,255,255,.9);box-shadow:0 5px 14px rgba(30,41,59,.08);color:#657386;font-size:6.4px;backdrop-filter:blur(8px)}.canvas-legend span{display:flex;align-items:center;gap:3px}.sw{width:6px;height:6px;border:1px solid;border-radius:2px}.sw.occupied{border-color:#7889df;background:#dfe6ff}.sw.available{border-color:#9aa8b7;background:#f7f9fb}.sw.attention{border-color:#d49b34;background:#fff0d6}
.pdf-layer{position:absolute;inset:0;display:grid;place-items:center;background:rgba(18,21,28,.34);backdrop-filter:grayscale(1)}.pdf-page{position:relative;width:57%;height:73%;padding:7% 6%;border:1px solid #d5d5d0;border-radius:3px;background:#f7f6f1;box-shadow:0 18px 42px rgba(0,0,0,.24);color:#333;transform:rotate(-1deg)}.pdf-page>span{padding:2px 4px;border:1px solid #bbb;border-radius:3px;color:#777;font-size:6px;font-weight:700}.pdf-page strong{display:block;margin-top:5%;font-size:12px;font-weight:650}.pdf-lines{width:52%;height:12%;margin-top:6%;background:repeating-linear-gradient(to bottom,#bbb 0 1px,transparent 1px 6px)}.pdf-plan{position:absolute;right:7%;bottom:9%;left:7%;height:44%;border:1px solid #999;background:linear-gradient(90deg,transparent 31%,#aaa 31% 31.5%,transparent 31.5% 68%,#aaa 68% 68.5%,transparent 68.5%),linear-gradient(0deg,transparent 47%,#aaa 47% 47.5%,transparent 47.5%)}.crop-layer{position:absolute;inset:6% 7%;border:1px solid rgba(86,108,224,.9);border-radius:5px;box-shadow:0 0 0 100vmax rgba(248,250,252,.5)}.crop-layer span{position:absolute;top:-19px;left:0;padding:3px 5px;border-radius:4px;background:#171a21;color:#fff;font-size:6px;font-weight:650;letter-spacing:.05em;text-transform:uppercase}.crop-layer i{position:absolute;top:0;bottom:0;left:4%;width:1px;background:linear-gradient(transparent,#7f91ff,transparent);box-shadow:0 0 12px rgba(127,145,255,.45);animation:scan 2.5s ease-in-out infinite}
.mode-pdf .spaces,.mode-pdf .fixtures,.mode-pdf .selection-tag,.mode-pdf .entrances,.mode-pdf .signal-nodes{opacity:.12}.mode-pdf .canvas-legend{opacity:.2}.mode-pdf .spaces text,.mode-pdf .fixtures text,.mode-crop .spaces text,.mode-crop .fixtures text{opacity:0}.mode-crop .spaces,.mode-crop .fixtures,.mode-crop .selection-tag,.mode-crop .entrances{opacity:.42}.mode-crop .space,.mode-crop .service{fill:rgba(255,255,255,.62);stroke:#8f9dad;stroke-dasharray:7 5;animation:geometryResolve 2.2s linear infinite}.mode-crop .canvas-legend{opacity:.35}.mode-labels .selection-tag,.mode-labels .select-halo{opacity:.45}.mode-labels .signal-nodes{opacity:.1}.mode-live .signal-nodes,.mode-ready .signal-nodes{opacity:1}.mode-live .selected,.mode-ready .selected{filter:drop-shadow(0 0 3px rgba(79,99,217,.4))}.mode-live .select-halo,.mode-ready .select-halo{animation:pulse 2.2s ease-in-out infinite}.mode-live .signal,.mode-ready .signal{animation:signalPulse 2.4s ease-in-out infinite}.mode-ready .floorplan{transform:scale(1.006)}
@keyframes scan{0%,10%{transform:translateX(0);opacity:0}20%,70%{opacity:1}90%,100%{transform:translateX(44vw);opacity:0}}@keyframes pulse{0%,100%{stroke-opacity:.25}50%{stroke-opacity:.95}}@keyframes geometryResolve{to{stroke-dashoffset:-24}}@keyframes signalPulse{0%,100%{stroke-opacity:.28;opacity:.55}50%{stroke-opacity:1;opacity:1}}
@media(max-width:640px){.compact-toolbar{padding-inline:7px;grid-template-columns:auto 1fr}.location{display:none}.state{font-size:6px}.canvas-surface{padding:3px}.canvas-legend{right:5px;bottom:5px}.canvas-legend span:nth-child(n+2){display:none}}
@media(prefers-reduced-motion:reduce){.crop-layer i,.mode-crop .space,.mode-crop .service,.mode-live .select-halo,.mode-ready .select-halo,.mode-live .signal,.mode-ready .signal{animation:none}.floorplan,.space,.floorplan text,.signal-nodes{transition:none}}
</style>

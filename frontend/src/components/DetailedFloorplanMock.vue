<script setup>
import { computed } from "vue";

const props = defineProps({
  mode: { type: String, default: "ready" },
  compact: { type: Boolean, default: false },
  presentation: { type: String, default: "full" },
});

const hero = computed(() => props.presentation === "hero");

const modeLabel = computed(() => {
  if (props.mode === "pdf") return "Source floorplan";
  if (props.mode === "crop") return "Geometry isolated";
  if (props.mode === "labels") return "Spaces resolved";
  if (props.mode === "live") return "Signals connected";
  return "Operational twin";
});
</script>

<template>
  <div class="mock" :class="[`mode-${mode}`, { compact, demo: presentation === 'demo', hero: presentation === 'hero' }]" role="img" :aria-label="`Space Twin coded floorplan demo — ${modeLabel}`">
    <aside v-if="!hero && presentation !== 'demo'" class="sidebar" aria-hidden="true">
      <div class="mock-brand">
        <span class="brand-mark"><i></i><i></i><i></i><i></i></span>
        <span><strong>Space Twin</strong><small>Operational twin</small></span>
      </div>
      <span class="nav-label">Workspace</span>
      <div class="mock-nav">
        <span class="active"><i class="nav-icon map"></i>Canvas</span>
        <span><i class="nav-icon event"></i>Spaces</span>
        <span><i class="nav-icon chart"></i>Signals</span>
        <span><i class="nav-icon task"></i>History</span>
      </div>
      <div class="workspace-presence"><i></i><span>Twin online</span><small>Riverside Workspace · L03</small></div>
    </aside>

    <section class="shell">
      <header v-if="!hero && presentation !== 'demo'" class="topbar" aria-hidden="true">
        <div class="crumb"><strong>Riverside Workspace</strong><span>·</span><em>Level 03</em></div>
        <div class="search">⌕ <span>Search space or signal</span><kbd>⌘K</kbd></div>
        <span class="avatar">ST</span>
      </header>
      <header v-if="presentation === 'demo'" class="demo-toolbar" aria-hidden="true">
        <div class="demo-product"><span class="brand-mark"><i></i><i></i><i></i><i></i></span><strong>Space Twin</strong></div>
        <div class="demo-location"><strong>Riverside Workspace</strong><span>/</span><em>Level 03</em></div>
        <span class="demo-state"><i></i>{{ modeLabel }}</span>
      </header>

      <div class="content">
        <div v-if="!hero" class="page-head" aria-hidden="true">
          <div><strong>Level 03</strong><small>12 spaces · geometry aligned · operational data attached</small></div>
          <span class="live-updated"><i></i>{{ modeLabel }}</span>
        </div>

        <div class="workspace">
          <section class="floor-card">
            <header v-if="!hero" class="floor-toolbar" aria-hidden="true">
              <div class="floor-title"><strong>Level 03 — spatial twin</strong><small>Overlay: live space status</small></div>
              <div class="legend">
                <span><i class="sw occupied"></i>Occupied</span>
                <span><i class="sw available"></i>Available</span>
                <span><i class="sw attention"></i>Attention</span>
              </div>
            </header>

            <div class="map-wrap">
              <svg class="floorplan" viewBox="0 0 560 420" :preserveAspectRatio="hero ? 'xMidYMin slice' : 'xMidYMid meet'" aria-hidden="true">
                <polygon class="site" points="18,14 462,14 542,94 542,406 18,406"/>
                <path class="walkway" d="M18 158h524v38H18z"/>
                <path class="walkway" d="M248 196h48v210h-48z"/>
                <path class="walkline" d="M26 177h508M272 200v198"/>
                <circle class="void" cx="272" cy="177" r="13"/>

                <g class="fixtures">
                  <rect class="fixture" x="316" y="165" width="58" height="24" rx="2"/>
                  <path class="fixture-line" d="M324 165v24M332 165v24M340 165v24M348 165v24M356 165v24"/>
                  <rect class="space available" x="206" y="163" width="26" height="28" rx="2"/>
                  <text class="code" x="219" y="180">P-01</text>
                  <rect class="space available" x="396" y="163" width="26" height="28" rx="2"/>
                  <text class="code" x="409" y="180">P-02</text>
                  <text class="wayfind" x="24" y="152">NORTH WING</text>
                  <text class="wayfind" transform="rotate(-90 278 300)" x="242" y="304">CENTRAL SPINE</text>
                </g>

                <g class="spaces">
                  <rect class="space occupied anchor" x="18" y="14" width="140" height="144"/>
                  <text class="anchor-name" x="88" y="82">Open studio</text><text class="meta" x="88" y="94">L3-01 · 620 sqm</text>
                  <rect class="space available" x="158" y="14" width="66" height="144"/><text class="code" x="191" y="82">L3-02</text><text class="space-name" x="191" y="93">Focus room</text>
                  <rect class="space attention" x="224" y="14" width="58" height="144"/><path class="tick" d="M272 14h10v10z"/><text class="code" x="253" y="82">L3-03</text><text class="space-name" x="253" y="93">Meeting 3A</text>
                  <rect class="space occupied" x="282" y="14" width="62" height="144"/><text class="code" x="313" y="82">L3-04</text><text class="space-name" x="313" y="93">Team room</text>
                  <rect class="space occupied" x="344" y="14" width="66" height="144"/><text class="code" x="377" y="82">L3-05</text><text class="space-name" x="377" y="93">Studio B</text>
                  <polygon class="space available" points="410,14 462,14 542,94 542,158 410,158"/><text class="code" x="478" y="112">L3-06</text><text class="space-name" x="478" y="123">Quiet zone</text>

                  <rect class="space available" x="18" y="196" width="78" height="66"/><text class="code" x="57" y="226">L3-07A</text><text class="space-name" x="57" y="237">Focus pods</text>
                  <rect class="space occupied selected" x="96" y="196" width="76" height="66"/><rect class="select-halo" x="92.5" y="192.5" width="83" height="73" rx="2"/><text class="code" x="134" y="226">L3-07</text><text class="space-name" x="134" y="237">Project room</text>
                  <rect class="space available" x="172" y="196" width="76" height="66"/><text class="code" x="210" y="226">L3-08</text><text class="available-note" x="210" y="237">Available</text>

                  <rect class="space occupied anchor" x="18" y="262" width="230" height="144"/><text class="anchor-name" x="90" y="288">Team lounge</text><text class="meta" x="90" y="300">L3-09 · shared space</text>
                  <path class="fixture-line" d="M26 316h68M26 344h68M26 372h68"/>
                  <circle v-for="(p, index) in [[132,330],[158,342],[132,360],[186,326],[212,344],[186,366],[216,380],[158,384]]" :key="index" class="seat" :cx="p[0]" :cy="p[1]" r="5"/>

                  <rect class="space attention" x="296" y="196" width="72" height="72"/><path class="tick" d="M358 196h10v10z"/><text class="code" x="332" y="229">L3-10</text><text class="space-name" x="332" y="240">Ops room</text>
                  <rect class="space available" x="296" y="268" width="72" height="68"/><text class="code" x="332" y="299">L3-11</text><text class="space-name" x="332" y="310">Storage</text>
                  <rect class="service" x="296" y="336" width="72" height="70" rx="3"/><path class="service-icon" d="M312 356h16v20h-16zM317 362v8m6-8v8M338 356h14M340 362v12m10-12v12M345 356v-3"/><text class="meta" x="332" y="392">Lift · services</text>

                  <rect class="space occupied" x="368" y="196" width="90" height="72"/><text class="code" x="413" y="229">L3-12</text><text class="space-name" x="413" y="240">Workshop</text>
                  <rect class="space available" x="458" y="196" width="84" height="72"/><text class="code" x="500" y="229">L3-13</text><text class="space-name" x="500" y="240">Meeting 3B</text>
                  <rect class="space occupied anchor" x="368" y="268" width="174" height="138"/><text class="anchor-name" x="455" y="332">Collaboration lab</text><text class="meta" x="455" y="344">L3-14 · 480 sqm</text>
                </g>

                <g class="signal-nodes">
                  <circle class="signal" cx="134" cy="220" r="4"/><circle class="signal-core" cx="134" cy="220" r="1.5"/>
                  <circle class="signal soft" cx="332" cy="223" r="4"/><circle class="signal-core attention-core" cx="332" cy="223" r="1.5"/>
                  <circle class="signal" cx="413" cy="223" r="4"/><circle class="signal-core" cx="413" cy="223" r="1.5"/>
                </g>

                <g class="entrances"><path class="gate-line" d="M252 406v7M292 406v7M252 413h40M272 419v-4M258 406a10 10 0 0 1 10-10M286 406a10 10 0 0 0-10-10"/><text class="gate" x="272" y="390">MAIN</text><text class="gate" x="272" y="399">ENTRY</text><path class="gate-line" d="M542 166v22M549 177h8m-3-3 3 3-3 3"/></g>

                <g class="selection-tag"><rect class="tag" x="78" y="160" width="112" height="26" rx="5"/><polygon class="tag" points="128,186 140,186 134,193"/><text class="tag-text" x="134" y="171">Project room · L3-07</text><text class="tag-sub" x="134" y="181">6 people · live</text></g>
              </svg>

              <div v-if="mode === 'pdf'" class="pdf-layer" aria-hidden="true">
                <div class="pdf-page"><span>PDF</span><strong>Level 03 floorplan</strong><div class="pdf-lines"></div><div class="pdf-plan"></div></div>
              </div>
              <div v-if="mode === 'crop'" class="crop-layer" aria-hidden="true"><span>Geometry isolated</span><i></i></div>
            </div>
          </section>

          <aside v-if="!hero" class="rail" aria-hidden="true">
            <section>
              <div class="sec-head"><span>Selected space</span><b class="chip"><i></i>L3-07</b></div>
              <strong class="rail-title">Project room</strong><small>42 sqm · 8-person capacity</small>
              <dl><div><dt>Live status</dt><dd>Occupied</dd></div><div><dt>People</dt><dd>6 / 8</dd></div><div><dt>Last update</dt><dd>18 sec ago</dd></div></dl>
            </section>
            <section><span class="rail-label">Connected signals</span><strong class="metric">3 live</strong><div class="mixbar"><i></i><i></i><i></i></div><small>Occupancy · space state · source link</small></section>
            <section><span class="rail-label">Floor state</span><div class="signal-summary"><strong>9 active</strong><svg viewBox="0 0 62 30"><path class="spark-fill" d="M2 24 10 21 18 22 26 16 34 17 42 11 50 12 58 6V28H2Z"/><polyline points="2,24 10,21 18,22 26,16 34,17 42,11 50,12 58,6"/></svg></div><small>2 available · 1 attention</small></section>
            <section class="activity"><div class="sec-head"><span>Live activity</span><strong>Now</strong></div><p><b>L3-04 · Team room</b><em>Occupied</em></p><p><b>L3-10 · Ops room</b><em>Attention</em></p><p><b>L3-13 · Meeting 3B</b><em>Available</em></p></section>
          </aside>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.mock { --slate-900:#172033; --slate-800:#273449; --slate-700:#334155; --slate-500:#64748b; --slate-400:#94a3b8; --slate-300:#cbd5e1; --slate-200:#e2e8f0; --blue:#586ee0; --blue-dark:#4055c3; display:grid; grid-template-columns:142px minmax(0,1fr); width:100%; aspect-ratio:16/9; overflow:hidden; background:#f3f6f8; color:#172033; font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif; font-size:12px; line-height:1.35; font-variant-numeric:tabular-nums; }
.sidebar { display:flex; min-width:0; flex-direction:column; padding:16px 12px 12px; color:#cbd5e1; background:#182033; }
.mock-brand { display:flex; gap:9px; align-items:center; margin:0 5px 22px; color:white; }
.brand-mark { display:grid; width:27px; height:27px; padding:5px; grid-template-columns:1fr 1fr; gap:2px; border-radius:7px; background:linear-gradient(145deg,#6579ea,#8b82df); box-shadow:0 5px 16px rgba(87,105,216,.28); }
.brand-mark i { border-radius:1px; background:#f3f4ff; }
.mock-brand > span:last-child { display:grid; min-width:0; }
.mock-brand strong { font-size:13px; font-weight:750; letter-spacing:.02em; }
.mock-brand small { margin-top:2px; color:#94a3b8; font-size:7px; }
.nav-label { margin:0 8px 8px; color:#7f8ea3; font-size:8px; font-weight:650; letter-spacing:.11em; text-transform:uppercase; }
.mock-nav { display:grid; gap:4px; }
.mock-nav span { display:flex; min-height:34px; padding:0 10px; align-items:center; gap:9px; border-radius:6px; color:#aab6c7; font-size:10px; }
.mock-nav .active { color:#eef0ff; background:rgba(107,121,226,.16); box-shadow:inset 3px 0 #8d98ff; }
.nav-icon { width:13px; height:13px; border:1.4px solid currentColor; border-radius:3px; opacity:.9; }
.nav-icon.chart { border-width:0 0 1.4px 1.4px; transform:skewY(-18deg); }.nav-icon.event{border-radius:2px}.nav-icon.task{border-radius:50%}
.workspace-presence { display:grid; margin-top:auto; padding:12px 8px 2px; grid-template-columns:auto 1fr; gap:2px 7px; border-top:1px solid rgba(255,255,255,.08); color:#94a3b8; font-size:8px; }
.workspace-presence i { width:6px; height:6px; margin-top:2px; border-radius:50%; background:#7f91ff; box-shadow:0 0 0 3px rgba(127,145,255,.12); }.workspace-presence small{grid-column:2;color:#d6dee9;font-size:8px}
.shell { display:grid; min-width:0; grid-template-rows:52px minmax(0,1fr); }
.topbar { display:flex; min-width:0; padding:0 16px 0 18px; align-items:center; gap:14px; border-bottom:1px solid #dce4ea; background:rgba(255,255,255,.97); }.crumb{min-width:0;flex:1;white-space:nowrap;font-size:10px}.crumb strong{color:#273449;font-weight:650}.crumb span{margin:0 6px;color:#cbd5e1}.crumb em{color:#64748b;font-style:normal}
.search { display:flex; width:190px; height:30px; padding:0 7px 0 10px; align-items:center; gap:7px; border:1px solid #e2e8f0; border-radius:6px; background:#f8fafc; color:#94a3b8; font-size:9px; }.search span{flex:1}.search kbd{padding:1px 4px;border:1px solid #e2e8f0;border-radius:4px;background:white;font:inherit;font-size:7px}.avatar{display:grid;width:30px;height:30px;place-items:center;border:2px solid white;border-radius:50%;background:#334155;box-shadow:0 0 0 1px #e2e8f0;color:white;font-size:8px;font-weight:700}
.content { display:grid; min-width:0; min-height:0; grid-template-rows:auto minmax(0,1fr); gap:8px; padding:10px 14px 12px; }.page-head{display:flex;align-items:flex-end;justify-content:space-between;gap:12px}.page-head>div{display:grid}.page-head strong{font-size:16px;font-weight:720;color:#1e293b}.page-head small{margin-top:1px;color:#626f83;font-size:8px}.live-updated{display:flex;align-items:center;gap:5px;color:#64748b;font-size:8px}.live-updated i{width:5px;height:5px;border-radius:50%;background:#687ee9;box-shadow:0 0 0 3px rgba(104,126,233,.08)}
.workspace { display:grid; min-width:0; min-height:0; grid-template-columns:minmax(0,1fr) minmax(184px,218px); gap:10px; }
.floor-card,.rail{min-width:0;min-height:0;border:1px solid #dce4ea;background:white;box-shadow:0 1px 2px rgba(30,41,59,.04),0 4px 12px rgba(30,41,59,.045)}.floor-card{display:grid;grid-template-rows:40px minmax(0,1fr);overflow:hidden;border-radius:10px}.floor-toolbar{display:flex;padding:0 12px;align-items:center;justify-content:space-between;gap:8px;border-bottom:1px solid #e7edf1}.floor-title{display:flex;min-width:0;align-items:center;gap:8px}.floor-title strong{font-size:9px;font-weight:650;color:#273449}.floor-title small{padding-left:8px;border-left:1px solid #e2e8f0;color:#64748b;font-size:7px}.legend{display:flex;align-items:center;gap:7px;color:#64748b;font-size:7px}.legend span{display:flex;align-items:center;gap:3px;white-space:nowrap}.sw{width:8px;height:8px;border:1px solid;border-radius:2px}.sw.occupied{border-color:#7889df;background:#dfe6ff}.sw.available{border-color:#9aa8b7;background:#f7f9fb}.sw.attention{border-color:#d49b34;background:#fff0d6}
.map-wrap{position:relative;min-width:0;min-height:0;padding:6px 8px 8px;overflow:hidden;background:linear-gradient(rgba(226,232,240,.35) 1px,transparent 1px),linear-gradient(90deg,rgba(226,232,240,.35) 1px,transparent 1px),#f8fafb;background-size:16px 16px}.floorplan{display:block;width:100%;height:100%;transform:scale(1);transition:transform 900ms cubic-bezier(.22,1,.36,1),filter 700ms ease}.site{fill:white;stroke:#aebbc8;stroke-width:1.4}.walkway{fill:#eef2f6}.walkline{fill:none;stroke:#d3dce6;stroke-dasharray:3 4}.void{fill:#f8fafc;stroke:#c3ceda;stroke-dasharray:2.5 2.5}.fixture,.service{fill:white;stroke:#c3ceda}.fixture-line,.seat{fill:none;stroke:#c9d4de;stroke-width:.9}.service-icon{fill:none;stroke:#64748b;stroke-width:1.2}.space{stroke-width:1.15;transition:fill 650ms ease,stroke 650ms ease,opacity 500ms ease}.occupied{fill:#dfe6ff;stroke:#7789df}.available{fill:#f7f9fb;stroke:#a4b0bc}.attention{fill:#fff0d6;stroke:#d49b34}.selected{fill:#d5defe;stroke:#4f63d9;stroke-width:2}.select-halo{fill:none;stroke:rgba(79,99,217,.45);stroke-width:1.4}.tick{fill:#b7791f}.floorplan text{font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;transition:opacity 480ms ease}.code{fill:#2f4658;font-size:7.4px;font-weight:680;text-anchor:middle}.space-name{fill:#52657a;font-size:6.9px;font-weight:500;text-anchor:middle}.available-note{fill:#7d8fa1;font-size:6.6px;font-style:italic;text-anchor:middle}.anchor-name{fill:#29435a;font-size:8.6px;font-weight:680;text-anchor:middle}.meta{fill:#64788c;font-size:6.6px;text-anchor:middle}.wayfind{fill:#8a99ab;font-size:6.2px;font-weight:620;letter-spacing:.14em}.gate{fill:#4f63d9;font-size:6.8px;font-weight:700;letter-spacing:.1em;text-anchor:middle}.gate-line{fill:none;stroke:#7183e6;stroke-width:1.2}.tag{fill:white;stroke:#c8d3dd}.tag-text{fill:#29435a;font-size:7px;font-weight:650;text-anchor:middle}.tag-sub{fill:#64788c;font-size:6.4px;text-anchor:middle}.signal-nodes{opacity:0;transition:opacity 520ms ease}.signal{fill:none;stroke:#6578df;stroke-width:1}.signal.soft{stroke:#d49b34}.signal-core{fill:#6578df}.attention-core{fill:#d49b34}
.rail{display:grid;grid-template-rows:auto auto auto minmax(0,1fr);overflow:hidden;border-radius:8px;transition:opacity 650ms ease,transform 700ms cubic-bezier(.22,1,.36,1)}.rail section{padding:10px 12px}.rail section+section{border-top:1px solid #e7edf1}.sec-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:5px;color:#64748b;font-size:8px;font-weight:650;text-transform:uppercase;letter-spacing:.06em}.chip{display:inline-flex;padding:2px 7px;align-items:center;gap:4px;border:1px solid #c7ceff;border-radius:999px;background:#f1f3ff;color:#4f63d9;font-size:8px;font-weight:700}.chip i{width:4px;height:4px;border-radius:50%;background:currentColor}.rail-title{display:block;color:#1e293b;font-size:12px;font-weight:700}.rail section>small{display:block;margin-top:2px;color:#64748b;font-size:7.5px}.rail dl{margin:6px 0 0}.rail dl div{display:flex;padding:3px 0;align-items:baseline;justify-content:space-between;gap:5px}.rail dl div+div{border-top:1px solid #eef2f5}.rail dt{color:#64748b;font-size:8px}.rail dd{margin:0;color:#273449;font-size:8.5px;font-weight:650}.rail-label{display:block;color:#64748b;font-size:8px;font-weight:650;text-transform:uppercase;letter-spacing:.06em}.metric{display:block;margin-top:2px;color:#1e293b;font-size:20px;font-weight:730;letter-spacing:-.03em}.mixbar{display:flex;height:6px;margin-top:6px;gap:2px;overflow:hidden;border-radius:4px}.mixbar i:nth-child(1){flex:9;background:#7183e6}.mixbar i:nth-child(2){flex:2;background:#cbd5e1}.mixbar i:nth-child(3){flex:1;background:#d8a34a}.signal-summary{display:flex;margin-top:2px;align-items:flex-end;justify-content:space-between;gap:8px}.signal-summary strong{font-size:16px;font-weight:730;color:#1e293b}.signal-summary svg{width:58px;height:28px}.spark-fill{fill:rgba(91,110,220,.1)}.signal-summary polyline{fill:none;stroke:#6578df;stroke-width:1.6}.activity p{display:flex;margin:0;padding:5px 0;align-items:center;justify-content:space-between;gap:5px}.activity p+p{border-top:1px solid #eef2f5}.activity b{overflow:hidden;color:#334155;font-size:7.8px;font-weight:620;text-overflow:ellipsis;white-space:nowrap}.activity em{color:#59657a;font-size:7.4px;font-style:normal;font-weight:680}
.pdf-layer{position:absolute;inset:0;display:grid;place-items:center;background:rgba(20,24,34,.32);backdrop-filter:grayscale(1)}.pdf-page{position:relative;width:54%;height:72%;padding:7% 6%;border:1px solid #d5d5d0;border-radius:3px;background:#f7f6f1;box-shadow:0 22px 50px rgba(0,0,0,.22);color:#333;transform:rotate(-1.2deg)}.pdf-page>span{padding:2px 4px;border:1px solid #bbb;border-radius:3px;color:#777;font-size:6px;font-weight:700}.pdf-page strong{display:block;margin-top:5%;font-size:14px;font-weight:650}.pdf-lines{width:52%;height:12%;margin-top:6%;background:repeating-linear-gradient(to bottom,#bbb 0 1px,transparent 1px 6px)}.pdf-plan{position:absolute;right:7%;bottom:9%;left:7%;height:44%;border:1px solid #999;background:linear-gradient(90deg,transparent 31%,#aaa 31% 31.5%,transparent 31.5% 68%,#aaa 68% 68.5%,transparent 68.5%),linear-gradient(0deg,transparent 47%,#aaa 47% 47.5%,transparent 47.5%)}.crop-layer{position:absolute;inset:7% 8%;border:1px solid rgba(86,108,224,.9);border-radius:6px;box-shadow:0 0 0 100vmax rgba(248,250,252,.5)}.crop-layer span{position:absolute;top:-23px;left:0;padding:3px 6px;border-radius:4px;background:#1e293b;color:white;font-size:7px;font-weight:650;letter-spacing:.05em;text-transform:uppercase}.crop-layer i{position:absolute;top:0;bottom:0;left:4%;width:1px;background:linear-gradient(transparent,#7f91ff,transparent);box-shadow:0 0 14px rgba(127,145,255,.45);animation:scan 2.5s ease-in-out infinite}
.mode-pdf .spaces,.mode-pdf .fixtures,.mode-pdf .selection-tag,.mode-pdf .entrances,.mode-pdf .signal-nodes{opacity:.12}.mode-pdf .rail{opacity:.08;transform:translateX(6px)}.mode-pdf .spaces text,.mode-pdf .fixtures text,.mode-crop .spaces text,.mode-crop .fixtures text{opacity:0}.mode-crop .spaces,.mode-crop .fixtures,.mode-crop .selection-tag,.mode-crop .entrances{opacity:.42}.mode-crop .rail{opacity:.15;transform:translateX(4px)}.mode-crop .space,.mode-crop .service{fill:rgba(255,255,255,.62);stroke:#8f9dad;stroke-dasharray:7 5;animation:geometryResolve 2.2s linear infinite}.mode-labels .rail{opacity:.32;transform:translateX(2px)}.mode-labels .selection-tag,.mode-labels .select-halo{opacity:.45}.mode-labels .signal-nodes{opacity:.1}.mode-live .rail{opacity:.78}.mode-live .signal-nodes,.mode-ready .signal-nodes{opacity:1}.mode-live .selected,.mode-ready .selected{filter:drop-shadow(0 0 3px rgba(79,99,217,.4))}.mode-live .select-halo,.mode-ready .select-halo{animation:pulse 2.2s ease-in-out infinite}.mode-live .signal,.mode-ready .signal{animation:signalPulse 2.4s ease-in-out infinite}.mode-ready .floorplan{transform:scale(1.006)}
.compact{grid-template-columns:104px minmax(0,1fr);font-size:10px}.compact .sidebar{padding:12px 8px 9px}.compact .mock-brand{margin:0 3px 14px;gap:6px}.compact .brand-mark{width:22px;height:22px;padding:4px}.compact .mock-brand strong{font-size:10px}.compact .mock-brand small,.compact .workspace-presence small,.compact .nav-label{display:none}.compact .mock-nav span{min-height:27px;padding:0 7px;font-size:8px}.compact .workspace-presence{padding-inline:4px}.compact .shell{grid-template-rows:38px minmax(0,1fr)}.compact .topbar{padding-inline:10px}.compact .search{display:none}.compact .content{padding:7px 9px 8px;gap:5px}.compact .page-head strong{font-size:12px}.compact .page-head small{font-size:6.5px}.compact .workspace{grid-template-columns:minmax(0,1fr) 154px;gap:6px}.compact .floor-card{grid-template-rows:30px minmax(0,1fr)}.compact .floor-toolbar{padding-inline:8px}.compact .floor-title small,.compact .legend span:nth-child(n+2){display:none}.compact .rail section{padding:7px 8px}.compact .metric{font-size:15px}.compact .signal-summary svg{width:42px}.compact .activity p:nth-of-type(n+3){display:none}
.mock.demo,.mock.hero{grid-template-columns:minmax(0,1fr)}.demo .shell{grid-template-rows:38px minmax(0,1fr)}.demo-toolbar{display:grid;min-width:0;padding:0 11px;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:12px;border-bottom:1px solid #dce4ea;background:rgba(255,255,255,.98)}.demo-product{display:flex;align-items:center;gap:7px;color:#1e293b}.demo-product .brand-mark{width:20px;height:20px;padding:4px;border-radius:6px;box-shadow:none}.demo-product strong{font-size:9px;font-weight:750;letter-spacing:.015em}.demo-location{display:flex;min-width:0;align-items:center;gap:6px;color:#94a3b8;font-size:8px;white-space:nowrap}.demo-location strong{overflow:hidden;color:#475569;font-weight:620;text-overflow:ellipsis}.demo-location span{color:#cbd5e1}.demo-location em{color:#64748b;font-style:normal}.demo-state{display:flex;align-items:center;gap:5px;padding:3px 7px;border:1px solid #dde3ea;border-radius:999px;background:#f8fafc;color:#526174;font-size:7px;font-weight:650;white-space:nowrap}.demo-state i{width:5px;height:5px;border-radius:50%;background:#687ee9;box-shadow:0 0 0 3px rgba(104,126,233,.08)}.demo.compact .content{padding-top:6px}.demo.compact .page-head{padding-inline:1px}.mock.hero,.mock.hero.compact{aspect-ratio:auto;height:100%;min-height:0;background:#f8fafb}.mock.hero .shell,.mock.hero.compact .shell,.mock.hero .content,.mock.hero .workspace,.mock.hero .floor-card,.mock.hero.compact .floor-card{grid-template-rows:minmax(0,1fr);min-height:0}.mock.hero .content,.mock.hero.compact .content{padding:0;gap:0}.hero .workspace{grid-template-columns:minmax(0,1fr);gap:0;height:100%}.hero .shell,.hero .content{height:100%}.hero .floor-card{position:relative;border:0;border-radius:0;background:#f8fafb;box-shadow:none}.hero .map-wrap{position:absolute;inset:0;padding:0}.hero .floorplan{position:absolute;inset:0;transform:none;width:100%;height:100%}.hero.mode-ready .floorplan{transform:none}
@keyframes scan{0%,10%{transform:translateX(0);opacity:0}20%,70%{opacity:1}90%,100%{transform:translateX(46vw);opacity:0}}@keyframes pulse{0%,100%{stroke-opacity:.25}50%{stroke-opacity:.95}}@keyframes geometryResolve{to{stroke-dashoffset:-24}}@keyframes signalPulse{0%,100%{stroke-opacity:.28;opacity:.55}50%{stroke-opacity:1;opacity:1}}
@media(max-width:760px){.mock{grid-template-columns:82px minmax(0,1fr)}.sidebar{padding:10px 6px}.mock-brand small,.nav-label,.workspace-presence small{display:none}.mock-brand{margin-inline:2px}.brand-mark{width:21px;height:21px;padding:4px}.mock-nav span{padding-inline:6px;font-size:7px}.shell{grid-template-rows:36px minmax(0,1fr)}.topbar{padding-inline:8px}.search,.crumb span,.crumb em{display:none}.content{padding:6px}.workspace{grid-template-columns:minmax(0,1fr) 130px;gap:5px}.floor-title small,.legend span:nth-child(n+2){display:none}.rail section{padding:6px}.rail dl div:nth-child(n+3),.activity p:nth-of-type(n+2){display:none}.mock.hero .shell,.mock.hero .content,.mock.hero .floor-card{grid-template-rows:minmax(0,1fr)}.mock.hero .content{padding:0}}
@media(prefers-reduced-motion:reduce){.crop-layer i,.mode-live .select-halo,.mode-ready .select-halo,.mode-crop .space,.mode-crop .service,.mode-live .signal,.mode-ready .signal{animation:none}.floorplan,.rail,.space,.floorplan text{transition:none}}
</style>

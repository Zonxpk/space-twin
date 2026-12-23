<script setup>
import { computed, nextTick, onMounted, ref, watch } from "vue";
import { RouterLink, useRoute } from "vue-router";
import LeasingBoard from "../components/demo/LeasingBoard.vue";
import PlanView from "../components/demo/PlanView.vue";
import SiteFooter from "../components/SiteFooter.vue";
import { samples } from "../demo/samples.js";
import { AS_OF, describeUnit, readSpaces, reconcile, summarise, toCsv } from "../demo/plan.js";
import { guides } from "../content/guides.js";

const steps = [
  { id: "scan", name: "Scan", next: "Read the text" },
  { id: "read", name: "Read", next: "Trace the units" },
  { id: "measure", name: "Measure", next: "Match the rent roll" },
  { id: "match", name: "Match", next: "Review the differences" },
  { id: "review", name: "Review", next: "See the result" },
  { id: "decide", name: "Decide", next: "Open the leasing board" },
  { id: "board", name: "Act", next: null },
];
const layers = [
  { id: "occupancy", name: "Occupancy", key: [["b2", "Let"], ["vacant", "Vacant"], ["check", "Not linked"]] },
  { id: "expiry", name: "Lease end", key: [["b4", "6 months"], ["b3", "12 months"], ["b2", "24 months"], ["b1", "Later"]] },
  { id: "rent", name: "Rent per sqm", key: [["b1", "Under ฿1,000"], ["b2", "฿1,000+"], ["b3", "฿1,400+"], ["b4", "฿1,900+"]] },
  { id: "area", name: "Area checks", key: [["check", "Raised or not linked"], ["none", "No action"]] },
];

const sampleId = ref(samples[0].id);
const step = ref("scan");
const layer = ref("occupancy");
const selected = ref(null);
const decisions = ref({});
const moves = ref([]);
const metres = ref(samples[0].dimension.metres);
const issueAt = ref(0);
const heading = ref(null);
const workspace = ref(null);

const sample = computed(() => samples.find((s) => s.id === sampleId.value));
const stepAt = computed(() => steps.findIndex((s) => s.id === step.value));
const knownLength = computed(() => (Number(metres.value) >= 1 ? Number(metres.value) : sample.value.dimension.metres));
const rescaled = computed(() => knownLength.value !== sample.value.dimension.metres);
const spaces = computed(() => readSpaces(sample.value, knownLength.value));
const result = computed(() => reconcile(sample.value, { metres: knownLength.value, decisions: decisions.value }));
const summary = computed(() => summarise(result.value));
const issues = computed(() => result.value.issues);
const issue = computed(() => issues.value[Math.min(issueAt.value, issues.value.length - 1)] ?? null);
const flagged = computed(() =>
  step.value === "review"
    ? new Set(issue.value?.unit ? [issue.value.unit.id] : [])
    : new Set(issues.value.flatMap((i) => (i.unit ? [i.unit.id] : []))),
);
const focus = computed(() => (step.value === "review" ? (issue.value?.unit ?? null) : null));
const chosen = computed(() => {
  const unit = result.value.units.find((u) => u.id === selected.value);
  return unit ? describeUnit(unit) : null;
});

const lettable = computed(() => spaces.value.filter((s) => s.lettable));
const labelled = computed(() => lettable.value.filter((s) => s.label));
const unread = computed(() => lettable.value.filter((s) => !s.label));
const compared = computed(() =>
  lettable.value.filter((s) => s.printedArea).map((s) => ({ ...s, off: s.area / s.printedArea - 1 })),
);
const worst = computed(() => Math.max(...compared.value.map((s) => Math.abs(s.off))));

const rollRows = computed(() =>
  sample.value.rentRoll.map((row) => {
    const unit = result.value.units.find((u) => u.rows.includes(row));
    const problem = issues.value.find((i) => i.row === row || i.partner === row);
    return { row, unit, problem };
  }),
);

const baht = (n) => `฿${Math.round(n).toLocaleString("en-US")}`;
const pct = (n, digits = 0) => `${(n * 100).toFixed(digits)}%`;
const sqm = (n) => `${n.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} sqm`;
const month = (date) => new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(date));

const issueTitle = {
  label: (i) => (i.unit.misread ? `One label was read as “${i.unit.misread}”` : "One unit’s label can’t be read"),
  area: (i) => `${i.row.code} measures ${i.difference > 0 ? "larger" : "smaller"} than it is billed`,
  merged: (i) => `${i.row.code} and ${i.partner.code} look like one unit`,
  norecord: (i) => `${i.unit.label ?? "This unit"} is not on the rent roll`,
  nospace: (i) => `${i.row.code} is billed but not on the plan`,
};
const issueReason = {
  label: (i) =>
    `The unit measures ${sqm(i.unit.area)}. The closest row with no unit is ${i.row.code}, ${i.row.tenant ?? "vacant"}, at ${sqm(i.row.billedArea)}. That is ${pct(i.difference, 1)} apart.`,
  area: (i) =>
    `The plan shows ${sqm(i.unit.area)}. The rent roll bills ${sqm(i.row.billedArea)}${i.row.tenant ? ` to ${i.row.tenant}` : ""}. ` +
    (i.monthly > 0
      ? `At ${baht(i.row.rate)} per sqm, the difference is worth ${baht(i.monthly)} a month. The lease may define area differently, so check it first.`
      : `At ${baht(i.row.rate)} per sqm, the tenant may be paying ${baht(-i.monthly)} a month too much.`),
  merged: (i) =>
    `Both rows are leased to ${i.row.tenant}. Together they bill ${sqm(i.row.billedArea + i.partner.billedArea)}, and the plan shows one space of ${sqm(i.unit.area)}. The wall between them is gone.`,
  norecord: (i) => `The plan shows ${sqm(i.unit.area)} here. No rent-roll row has this code or a matching area.`,
  nospace: (i) => `${i.row.tenant ?? "A vacant row"} is listed at ${sqm(i.row.billedArea)}, and no space on the plan fits it.`,
};

function clear() {
  decisions.value = {};
  moves.value = [];
  selected.value = null;
  issueAt.value = 0;
}

function openSample(id) {
  if (id === sampleId.value) return;
  sampleId.value = id;
  metres.value = sample.value.dimension.metres;
  layer.value = "occupancy";
  step.value = "scan";
  clear();
}

async function go(id) {
  step.value = id;
  selected.value = null;
  if (id === "review") issueAt.value = Math.max(0, issues.value.findIndex((i) => !i.decision));
  await nextTick();
  heading.value?.focus({ preventScroll: true });
  // On a phone the panel sits below the plan, so the next step would open off-screen.
  if (window.matchMedia("(max-width: 980px)").matches) workspace.value.scrollIntoView();
}

function decide(option) {
  decisions.value = { ...decisions.value, [issue.value.id]: option };
  const open = issues.value.findIndex((i) => !i.decision);
  if (open >= 0) issueAt.value = open;
}

function restart() {
  clear();
  go("scan");
}

function download() {
  const url = URL.createObjectURL(new Blob(["\ufeff", toCsv(result.value)], { type: "text/csv;charset=utf-8" }));
  const link = Object.assign(document.createElement("a"), { href: url, download: `${sample.value.id}-reconciled.csv` });
  link.click();
  URL.revokeObjectURL(url);
}

// Decisions were made against the old areas, so a new scale has to be reviewed again.
watch(knownLength, clear);

// Pages are prerendered without a hash, so a link to the board is followed after mounting.
const route = useRoute();
onMounted(() => {
  if (route.hash === "#board") step.value = "board";
});
</script>

<template>
  <div class="demo">
    <header class="bar">
      <RouterLink class="brand" to="/">Space Twin</RouterLink>
      <div class="plans" role="group" aria-label="Sample plan">
        <button v-for="s in samples" :key="s.id" type="button" :aria-pressed="s.id === sampleId" @click="openSample(s.id)">
          {{ s.name }}<small>{{ s.kind }}</small>
        </button>
      </div>
      <p class="made-up">Invented plans and tenants</p>
    </header>

    <main>
      <section ref="workspace" class="workspace" :class="{ acting: step === 'board' }" aria-label="Floor plan demo">
        <div class="stage">
          <ol class="steps">
            <li v-for="(s, i) in steps" :key="s.id">
              <button type="button" :aria-current="s.id === step ? 'step' : undefined" :class="{ done: i < stepAt }" @click="go(s.id)">
                <span>{{ i + 1 }}</span>{{ s.name }}
              </button>
            </li>
          </ol>
          <LeasingBoard
            v-if="step === 'board'"
            ref="heading"
            :key="sample.id"
            v-model:moves="moves"
            :sample="sample"
            :metres="knownLength"
            :decisions="decisions"
          />
          <div v-else class="sheet" :class="{ paper: step !== 'decide' }">
            <PlanView
              :key="sample.id"
              :sample="sample"
              :spaces="spaces"
              :units="result.units"
              :step="step"
              :layer="layer"
              :selected="selected"
              :focus="focus"
              :flagged="flagged"
              @select="selected = selected === $event ? null : $event"
            />
          </div>
          <div v-if="step === 'decide'" class="layers">
            <div role="group" aria-label="Colour the plan by">
              <button v-for="l in layers" :key="l.id" type="button" :aria-pressed="layer === l.id" @click="layer = l.id">{{ l.name }}</button>
            </div>
            <ul aria-label="Key">
              <li v-for="[tone, label] in layers.find((l) => l.id === layer).key" :key="label"><i :class="tone" />{{ label }}</li>
            </ul>
          </div>
        </div>

        <aside v-if="step !== 'board'" class="panel">
          <div class="panel-body">
            <template v-if="step === 'scan'">
              <h1 ref="heading" tabindex="-1">Does the floor plan match the rent roll?</h1>
              <p class="lead">
                Start with a bad scan of a mall floor. Finish knowing which units are vacant, which leases end soon, and where the
                billed area looks wrong.
              </p>
              <dl class="facts">
                <div><dt>Drawing</dt><dd>{{ sample.name }}, {{ sample.level }}</dd></div>
                <div><dt>Condition</dt><dd>{{ sample.condition }}</dd></div>
                <div><dt>Tilt found</dt><dd>{{ Math.abs(sample.skew).toFixed(1) }}°</dd></div>
                <div><dt>Rent roll</dt><dd>{{ sample.rentRoll.length }} rows, dated {{ month(AS_OF) }}</dd></div>
              </dl>
              <p class="note">The reading and tracing ran earlier and were saved. The matching runs now, in your browser.</p>
            </template>

            <template v-else-if="step === 'read'">
              <h2 ref="heading" tabindex="-1">{{ labelled.length }} of {{ lettable.length }} unit labels were read</h2>
              <p class="lead">
                The page is straightened, then text recognition (OCR) finds every piece of text and says how sure it is.
              </p>
              <ul v-if="unread.length" class="callouts">
                <li v-for="s in unread" :key="s.id">
                  <strong>{{ s.misread ? `Read as “${s.misread}”, which is not a unit code` : "One label is unreadable" }}</strong>
                  <span v-if="s.printedArea">Its printed area came through: {{ sqm(s.printedArea) }}</span>
                </li>
              </ul>
              <table>
                <thead><tr><th>Unit</th><th class="n">Printed area</th><th class="n">Label certainty</th></tr></thead>
                <tbody>
                  <tr v-for="s in labelled" :key="s.id">
                    <td>{{ s.label }}</td><td class="n">{{ s.printedArea ? sqm(s.printedArea) : "None" }}</td><td class="n">{{ pct(s.confidence) }}</td>
                  </tr>
                </tbody>
              </table>
            </template>

            <template v-else-if="step === 'measure'">
              <h2 ref="heading" tabindex="-1">One known length turns pixels into square metres</h2>
              <p class="lead">
                Computer vision traces the walls and closes the door gaps. The dimension line on the drawing sets the scale.
              </p>
              <label class="length">
                <span>Length of the marked line</span>
                <span class="field"><input v-model.number="metres" type="number" min="1" step="0.5" inputmode="decimal" /> m</span>
              </label>
              <p v-if="rescaled" class="warn" role="status">
                You changed the scale. Areas are now up to {{ pct(worst) }} away from the ones printed on the drawing.
                <button type="button" class="text" @click="metres = sample.dimension.metres">Use {{ sample.dimension.metres }} m</button>
              </p>
              <p v-else class="ok" role="status">Every traced area is within {{ pct(worst, 1) }} of the one printed on the drawing.</p>
              <table>
                <thead><tr><th>Unit</th><th class="n">Traced</th><th class="n">Printed</th><th class="n">Apart</th></tr></thead>
                <tbody>
                  <tr v-for="s in compared" :key="s.id" :class="{ on: selected === s.id }">
                    <td>{{ s.label ?? "Unread" }}</td><td class="n">{{ s.area.toFixed(1) }}</td><td class="n">{{ s.printedArea.toFixed(1) }}</td><td class="n">{{ pct(Math.abs(s.off), 1) }}</td>
                  </tr>
                </tbody>
              </table>
              <p class="note">
                Checked against the original geometry of this invented plan: rooms overlap {{ pct(sample.quality.meanIou, 1) }} on average,
                and the worst area error is {{ pct(sample.quality.maxAreaError, 1) }}. Real drawings will be harder.
              </p>
            </template>

            <template v-else-if="step === 'match'">
              <h2 ref="heading" tabindex="-1">{{ issues.length }} differences need a person</h2>
              <p class="lead">
                Each unit is matched to the rent roll by its label. Areas more than 5% apart are held for review, and so is anything that can’t be matched.
              </p>
              <table>
                <thead><tr><th>Unit</th><th>Tenant</th><th class="n">Billed</th><th class="n">Plan</th></tr></thead>
                <tbody>
                  <tr v-for="{ row, unit, problem } in rollRows" :key="row.code" :class="{ flag: problem && !problem.decision, on: unit && selected === unit.id }">
                    <td>{{ row.code }}</td><td>{{ row.tenant ?? "Vacant" }}</td><td class="n">{{ row.billedArea.toFixed(1) }}</td>
                    <td class="n">{{ unit ? unit.area.toFixed(1) : "No match" }}</td>
                  </tr>
                </tbody>
              </table>
            </template>

            <template v-else-if="step === 'review'">
              <template v-if="issue">
                <p class="count">Difference {{ issues.indexOf(issue) + 1 }} of {{ issues.length }}</p>
                <h2 ref="heading" tabindex="-1">{{ issueTitle[issue.kind](issue) }}</h2>
                <p class="lead">{{ issueReason[issue.kind](issue) }}</p>
                <div class="choices" role="group" aria-label="Your decision">
                  <button v-for="o in issue.options" :key="o.id" type="button" class="choice" :aria-pressed="issue.decision === o.id" @click="decide(o.id)">
                    {{ o.label }}
                  </button>
                </div>
                <ol class="queue" aria-label="All differences">
                  <li v-for="(i, n) in issues" :key="i.id">
                    <button type="button" :aria-current="i === issue ? 'true' : undefined" @click="issueAt = n">
                      <span>{{ issueTitle[i.kind](i) }}</span>
                      <small>{{ i.decision ? i.options.find((o) => o.id === i.decision).label : "Open" }}</small>
                    </button>
                  </li>
                </ol>
              </template>
              <template v-else>
                <h2 ref="heading" tabindex="-1">Nothing to review</h2>
                <p class="lead">Every unit on the plan matches the rent roll.</p>
              </template>
            </template>

            <template v-else>
              <template v-if="chosen">
                <button type="button" class="text" @click="selected = null">Back to the whole floor</button>
                <h2 ref="heading" tabindex="-1">{{ chosen.code }}</h2>
                <p class="lead">{{ chosen.tenant ?? { vacant: "Vacant", unlinked: "Not linked to the rent roll", excluded: "Not for letting" }[chosen.status] }}</p>
                <dl class="facts">
                  <div v-if="chosen.category"><dt>Category</dt><dd>{{ chosen.category }}</dd></div>
                  <div><dt>Plan area</dt><dd>{{ sqm(chosen.area) }}</dd></div>
                  <div v-if="chosen.billedArea"><dt>{{ chosen.tenant ? "Billed area" : "Listed area" }}</dt><dd>{{ sqm(chosen.billedArea) }}</dd></div>
                  <div v-if="chosen.rent"><dt>Monthly rent</dt><dd>{{ baht(chosen.rent) }}</dd></div>
                  <div v-if="chosen.rentPerSqm"><dt>Rent per plan sqm</dt><dd>{{ baht(chosen.rentPerSqm) }}</dd></div>
                  <div v-if="chosen.askingRate"><dt>Asking rent per sqm</dt><dd>{{ baht(chosen.askingRate) }}</dd></div>
                  <div v-if="chosen.expires"><dt>Lease ends</dt><dd>{{ month(chosen.expires) }}</dd></div>
                </dl>
                <p v-if="chosen.raised" class="warn">Raised for a lease check: billed and plan areas differ.</p>
              </template>
              <template v-else>
                <h2 ref="heading" tabindex="-1">
                  <template v-if="summary.underBilled">{{ baht(summary.underBilled) }} a month may be going unbilled</template>
                  <template v-else>{{ pct(summary.occupancy) }} of the floor is let</template>
                </h2>
                <p v-if="summary.open" class="warn">
                  {{ summary.open }} {{ summary.open === 1 ? "difference is" : "differences are" }} still open, so these totals can change.
                  <button type="button" class="text" @click="go('review')">Review now</button>
                </p>
                <dl class="facts">
                  <div><dt>Let</dt><dd>{{ pct(summary.occupancy) }} of {{ sqm(summary.area) }}</dd></div>
                  <div><dt>Rent billed</dt><dd>{{ baht(summary.monthlyRent) }} a month</dd></div>
                  <div><dt>Vacant units at asking rent</dt><dd>{{ baht(summary.vacantRent) }} a month</dd></div>
                  <div v-if="summary.overBilled"><dt>Possibly over-billed</dt><dd>{{ baht(summary.overBilled) }} a month</dd></div>
                </dl>
                <h3>Do first</h3>
                <ul class="todo">
                  <li v-for="i in summary.raised" :key="i.id">
                    <button type="button" @click="selected = i.unit.id">Check the lease area for {{ i.row.code }}, {{ i.row.tenant ?? "vacant" }}</button>
                  </li>
                  <li v-for="u in summary.expiring.slice(0, 3)" :key="u.id">
                    <button type="button" @click="selected = u.id">Renew {{ u.code }}, {{ u.tenant }}, by {{ month(u.expires) }}</button>
                  </li>
                  <li v-for="u in summary.vacant" :key="u.id">
                    <button type="button" @click="selected = u.id">Let {{ u.code }}, {{ sqm(u.area) }}</button>
                  </li>
                </ul>
              </template>
            </template>
          </div>

          <footer class="panel-foot" :class="{ last: step === 'decide' }">
            <template v-if="step === 'decide'">
              <button type="button" class="solid" @click="go('board')">{{ steps[stepAt].next }}</button>
              <button type="button" class="quiet" @click="download">Download as CSV</button>
              <button type="button" class="quiet" @click="restart">Start again</button>
            </template>
            <button v-else type="button" class="solid" @click="go(steps[stepAt + 1].id)">{{ steps[stepAt].next }}</button>
          </footer>
        </aside>
      </section>

      <section class="about">
        <h2>What is real in this demo</h2>
        <div class="split">
          <p>
            The three malls, their tenants and their rents are invented. The reading and tracing are real. Each drawing was damaged on
            purpose, then read with OCR and traced with OpenCV. Those results were saved, mistakes included.
          </p>
          <p>
            Models handle the messy part, which is reading and tracing. Fixed rules handle the money, which is matching, tolerances and
            totals. A person settles whatever is uncertain. An area difference is a reason to open the lease, not proof of an error.
          </p>
        </div>
        <h2>Read more</h2>
        <ul class="reading">
          <li v-for="g in guides" :key="g.path" :lang="g.lang"><RouterLink :to="g.path">{{ g.heading }}</RouterLink></li>
        </ul>
      </section>
    </main>
    <SiteFooter />
  </div>
</template>

<style scoped>
.demo { --ink: #0b0b0f; --muted: #6e6e73; --line: rgba(20, 20, 24, 0.12); --soft: #f5f5f7; --signal: #4a55b8; --check: #92400e; background: #fff; color: var(--ink); font: 400 15px/1.5 Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
:where(.demo) :where(h1, h2, h3, p, dl, dd, ul, ol) { margin: 0; padding: 0; list-style: none; }
button, input { font: inherit; color: inherit; }
button { background: none; border: 0; padding: 0; cursor: pointer; text-align: left; }
:is(button, a, input):focus-visible { outline: 3px solid var(--signal); outline-offset: 2px; border-radius: 6px; }

.bar { display: flex; align-items: center; gap: 28px; height: 60px; padding: 0 24px; border-bottom: 1px solid var(--line); }
.brand { font-weight: 600; color: inherit; text-decoration: none; white-space: nowrap; }
.plans { display: flex; gap: 4px; flex: 1; overflow-x: auto; }
.plans button { padding: 7px 14px; border-radius: 10px; font-weight: 500; white-space: nowrap; }
.plans small { margin-left: 8px; font-size: 13px; font-weight: 400; color: var(--muted); }
.plans button:hover { background: var(--soft); }
.plans button[aria-pressed="true"] { background: var(--soft); box-shadow: inset 0 0 0 1px var(--line); }
.made-up { font-size: 13px; color: var(--muted); white-space: nowrap; }

.workspace { display: grid; grid-template: minmax(0, 1fr) / minmax(0, 1fr) 420px; height: calc(100dvh - 60px); min-height: 560px; }
.workspace.acting { grid-template: auto / minmax(0, 1fr); height: auto; min-height: calc(100dvh - 60px); }
.stage { display: flex; flex-direction: column; gap: 16px; min-width: 0; min-height: 0; padding: 18px 24px 24px; background: var(--soft); }
.steps { display: flex; gap: 4px; }
.steps li { flex: 1; }
.steps button { display: flex; align-items: center; gap: 8px; width: 100%; padding: 8px 4px; border-top: 3px solid #d4d4da; font-size: 14px; color: var(--muted); }
.steps button span { font-variant-numeric: tabular-nums; }
.steps button.done { border-color: #a4a4ad; }
.steps button:hover { color: var(--ink); }
.steps button[aria-current] { border-color: var(--ink); color: var(--ink); font-weight: 600; }
.sheet { flex: 1; min-height: 0; display: grid; place-items: center; overflow: hidden; border-radius: 8px; }

.layers { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px 20px; }
.layers [role="group"] { display: flex; gap: 2px; padding: 3px; border-radius: 11px; background: #e4e4e9; }
.layers button { padding: 6px 13px; border-radius: 8px; font-size: 14px; }
.layers button[aria-pressed="true"] { background: #fff; font-weight: 600; }
.layers ul { display: flex; flex-wrap: wrap; gap: 6px 16px; font-size: 13px; color: #4c4c52; }
.layers li { display: flex; align-items: center; gap: 7px; }
.layers i { width: 15px; height: 15px; border-radius: 4px; background: #dfe0e6; }
.layers i.b1 { background: #dfe2f8; } .layers i.b2 { background: #b9c0ef; } .layers i.b3 { background: #7f8ae0; } .layers i.b4 { background: #3d489f; }
.layers i.check { background: #fbdcae; box-shadow: inset 0 0 0 2px #b45309; }
.layers i.vacant { background: repeating-linear-gradient(45deg, #fff 0 3px, #8a8a91 3px 5px); box-shadow: inset 0 0 0 1px #6e6e73; }

.panel { display: flex; flex-direction: column; min-height: 0; border-left: 1px solid var(--line); }
.panel-body { flex: 1; min-height: 0; overflow-y: auto; padding: 28px 28px 20px; display: flex; flex-direction: column; gap: 16px; }
.panel-body > * { flex-shrink: 0; }
.panel :is(h1, h2) { font-size: 27px; line-height: 1.16; font-weight: 600; letter-spacing: -0.022em; text-wrap: balance; }
.panel :is(h1, h2):focus { outline: none; }
.panel h3 { font-size: 15px; font-weight: 600; }
.lead { color: #4c4c52; }
.note, .count { font-size: 13px; color: var(--muted); }
.facts div { display: flex; justify-content: space-between; gap: 20px; padding: 10px 0; border-bottom: 1px solid var(--line); }
.facts dt { color: var(--muted); }
.facts dd { text-align: right; font-weight: 500; font-variant-numeric: tabular-nums; }
.callouts { display: grid; gap: 8px; }
.callouts li, .warn { padding: 12px 14px; border-radius: 10px; background: #fef3e2; color: #6b3208; }
.callouts li { display: grid; }
.ok { font-weight: 500; }
.text { color: var(--signal); font-weight: 500; text-decoration: underline; text-underline-offset: 3px; }
.warn .text { color: inherit; font-weight: 600; }
.length { display: flex; align-items: center; justify-content: space-between; gap: 16px; font-weight: 500; }
.field { display: flex; align-items: center; gap: 8px; }
.field input { width: 104px; padding: 9px 12px; border: 1px solid #a4a4ad; border-radius: 10px; background: #fff; text-align: right; font-variant-numeric: tabular-nums; }

table { width: 100%; border-collapse: collapse; font-size: 14px; }
th { padding: 6px 0; font-weight: 500; color: var(--muted); text-align: left; }
td { padding: 8px 0; border-top: 1px solid var(--line); }
:is(th, td):not(:last-child) { padding-right: 10px; }
.n { text-align: right; font-variant-numeric: tabular-nums; }
td:first-child { font-weight: 500; white-space: nowrap; }
tr.flag td { color: var(--check); font-weight: 500; }
tr.on td { background: var(--soft); }

.choices { display: grid; gap: 8px; }
.choice { padding: 12px 16px; border: 1px solid #a4a4ad; border-radius: 12px; font-weight: 500; }
.choice:hover { background: var(--soft); }
.choice[aria-pressed="true"] { border-color: var(--ink); box-shadow: inset 0 0 0 1px var(--ink); }
.choice[aria-pressed="true"]::after { content: "Chosen"; float: right; font-weight: 400; color: var(--muted); }
.queue { margin-top: 8px; }
.queue button { display: grid; gap: 1px; width: 100%; padding: 10px 12px; border-top: 1px solid var(--line); }
.queue small { font-size: 13px; color: var(--muted); }
.queue button:hover, .queue button[aria-current] { background: var(--soft); }
.queue button[aria-current] span { font-weight: 600; }
.todo button { width: 100%; padding: 10px 0; border-top: 1px solid var(--line); }
.todo button:hover { text-decoration: underline; text-underline-offset: 3px; }

.panel-foot { display: flex; align-items: center; gap: 18px; padding: 16px 28px; border-top: 1px solid var(--line); background: #fff; }
.panel-foot.last { flex-wrap: wrap; gap: 14px 24px; }
.last .solid { flex-basis: 100%; }
.solid { flex: 1; padding: 13px 22px; border-radius: 999px; background: var(--ink); color: #fff; font-weight: 600; text-align: center; }
.solid:hover { background: #2a2a31; }
.quiet { font-weight: 500; }

.about { max-width: 1080px; margin: 0 auto; padding: 88px 24px; }
.about h2 { font-size: 30px; line-height: 1.15; font-weight: 600; letter-spacing: -0.025em; }
.split { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin: 20px 0 64px; font-size: 17px; line-height: 1.6; color: #3a3a40; }
.reading { margin-top: 16px; }
.reading a { display: block; padding: 16px 0; border-top: 1px solid var(--line); font-size: 19px; color: inherit; text-decoration: none; }
.reading a:hover { text-decoration: underline; text-underline-offset: 4px; }

@media (max-width: 980px) {
  .bar { gap: 14px; padding: 0 16px; }
  .made-up, .plans small { display: none; }
  .workspace { grid-template: auto / minmax(0, 1fr); height: auto; min-height: 0; }
  .workspace.acting { min-height: 0; }
  .stage { padding: 12px 16px 16px; }
  .sheet { overflow-x: auto; place-items: start; }
  .sheet :deep(.at-decide), .sheet :deep(.at-match), .sheet :deep(.at-measure) { min-width: 680px; }
  .steps button { flex-direction: column; align-items: flex-start; gap: 0; font-size: 13px; }
  .panel { border-left: 0; border-top: 1px solid var(--line); }
  .panel-body { overflow: visible; padding: 24px 20px; }
  .panel-foot { position: sticky; bottom: 0; padding: 12px 20px calc(12px + env(safe-area-inset-bottom)); }
  .layers [role="group"] { overflow-x: auto; max-width: 100%; }
  .layers button { white-space: nowrap; }
  .split { grid-template-columns: 1fr; gap: 18px; }
  .about { padding: 64px 20px; }
}
</style>

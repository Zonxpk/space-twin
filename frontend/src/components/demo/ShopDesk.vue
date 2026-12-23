<script setup>
import { computed, ref } from "vue";
import { baht, sqm } from "../../demo/hunt.js";
import { rentRange, tryRent } from "../../demo/facts.js";

const props = defineProps({
  shop: { type: Object, required: true },
  /** Inside a card the shop is already named and measured. */
  named: { type: Boolean, default: false },
});
defineEmits(["close"]);

const rate = ref(props.shop.rate);
const range = computed(() => rentRange(props.shop));
const tried = computed(() => tryRent(props.shop, rate.value));
const signed = (n, text) => `${n < 0 ? "−" : "+"}${text}`;
const versus = (n) => (n === 0 ? "at the middle rate here" : `${Math.abs(n)}% ${n < 0 ? "below" : "above"} the middle rate here`);
const facts = computed(() => {
  const { isLet, rent, area, ends } = props.shop;
  return [
    isLet ? ["Rent a month", baht(rent)] : ["Rent a month", "None"],
    [isLet ? "Rent per sqm" : "Asking per sqm", props.shop.rate ? baht(props.shop.rate) : "Not set"],
    ...(props.named ? [] : [["Measured", sqm(area)]]),
    isLet ? ["Lease ends", ends] : ["Lease", "None"],
  ];
});
</script>

<template>
  <div class="desk" :class="{ wide: !named }">
    <div v-if="!named" class="who">
      <b>{{ shop.code }}</b><strong>{{ shop.name }}</strong><small v-if="shop.category">{{ shop.category }}</small>
      <button type="button" class="quiet" @click="$emit('close')">Whole floor</button>
    </div>
    <dl>
      <div v-for="[label, value] in facts" :key="label"><dt>{{ label }}</dt><dd>{{ value }}</dd></div>
    </dl>
    <div v-if="shop.rate" class="try">
      <div class="line">
        <label :for="`rate-${shop.id}`">Try a rent <b>{{ baht(rate) }}</b> per sqm</label>
        <button v-if="rate !== shop.rate" type="button" class="quiet" @click="rate = shop.rate">Reset</button>
        <button v-else-if="shop.market && shop.market !== rate" type="button" class="quiet" @click="rate = shop.market">Use middle rate</button>
      </div>
      <input :id="`rate-${shop.id}`" v-model.number="rate" type="range" :min="range.min" :max="range.max" step="1" :aria-valuetext="`${baht(rate)} per sqm, ${baht(tried.rent)} a month`" />
      <p>
        <b>{{ baht(tried.rent) }}</b> a month<template v-if="shop.isLet && rate !== shop.rate">, <b :class="tried.change < 0 ? 'down' : 'up'">{{ signed(tried.change, baht(Math.abs(tried.change))) }}</b></template><template v-if="tried.against !== null">. {{ versus(tried.against).replace(/^./, (c) => c.toUpperCase()) }}</template>
      </p>
    </div>
  </div>
</template>

<style scoped>
.desk { display: grid; gap: 12px; color: #17172b; }
dl, dd, p { margin: 0; }
.who { display: flex; align-items: center; gap: 9px; min-width: 0; }
.who b { flex: none; padding: 2px 7px; border-radius: 6px; box-shadow: inset 0 0 0 1.5px #17172b; font-size: 13px; font-weight: 700; }
.who strong { overflow: hidden; font-size: 16px; font-weight: 650; text-overflow: ellipsis; white-space: nowrap; }
.who small { font-size: 13px; color: #55556c; white-space: nowrap; }
.quiet { margin-left: auto; min-height: 28px; padding: 0 10px; border: 0; border-radius: 9px; background: #eef0ff; color: #2340d8; font: inherit; font-size: 13px; font-weight: 600; white-space: nowrap; cursor: pointer; }
.quiet:hover { background: #dfe4ff; }
.quiet:focus-visible, input:focus-visible { outline: 3px solid #2b4dff; outline-offset: 2px; }
dl { display: grid; grid-template-columns: repeat(auto-fit, minmax(94px, 1fr)); gap: 8px 14px; }
dt { font-size: 12px; line-height: 1.35; color: #55556c; }
dd { font-size: 15px; line-height: 1.35; font-weight: 650; font-variant-numeric: tabular-nums; white-space: nowrap; }
.try { display: grid; gap: 5px; padding-top: 10px; border-top: 1px solid rgba(23, 23, 43, 0.12); }
.line { display: flex; align-items: center; gap: 8px; min-height: 28px; font-size: 14px; }
.line b, .try p b { font-weight: 650; font-variant-numeric: tabular-nums; }
.try p { font-size: 13px; line-height: 1.4; color: #55556c; }
.try p b { color: #17172b; }
.try p .up { color: #08734a; }
.try p .down { color: #b3203c; }
input { width: 100%; height: 22px; margin: 0; accent-color: #2b4dff; cursor: pointer; }
@media (min-width: 981px) and (max-width: 1180px) {
  .wide { grid-template-columns: 1fr 1fr; gap: 10px 22px; }
  .who { grid-column: 1 / -1; }
  .wide .try { padding: 0; border: 0; }
}
@media (max-width: 980px) {
  .quiet { min-height: 44px; padding: 0 14px; }
  input { height: 44px; }
}
@media (max-width: 480px) {
  .who small { display: none; }
  .who ~ dl { grid-template-columns: 1fr 1fr; }
}
</style>

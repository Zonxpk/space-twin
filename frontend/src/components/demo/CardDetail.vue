<script setup>
import { computed } from "vue";

const props = defineProps({ card: { type: Object, required: true }, column: { type: String, default: null } });
defineEmits(["move"]);

const NEXT = {
  check: ["Accept and start", "doing"],
  doing: ["Sent, now waiting", "waiting"],
  waiting: ["Mark as done", "done"],
  done: ["Open it again", "check"],
};
const action = computed(() => NEXT[props.column]);
</script>

<template>
  <div class="detail">
    <dl>
      <div v-for="[label, value] in card.rows" :key="label"><dt>{{ label }}</dt><dd>{{ value }}</dd></div>
    </dl>
    <p class="value">{{ card.value }}<small>{{ card.note }}</small></p>
    <template v-if="action">
      <div class="act">
        <p class="next"><strong>Next step</strong>{{ card.next }}</p>
        <button type="button" @click="$emit('move', action[1])">{{ action[0] }}</button>
      </div>
    </template>
  </div>
</template>

<style scoped>
.detail, .act { display: grid; gap: 14px; }
.detail { color: #17172b; font-size: 14px; }
dl, dd, p { margin: 0; }
dl div { display: flex; justify-content: space-between; gap: 16px; padding: 7px 0; border-bottom: 1px solid rgba(23, 23, 43, 0.12); }
dt { color: #55556c; }
dd { font-weight: 600; text-align: right; font-variant-numeric: tabular-nums; }
.value { font-size: 24px; line-height: 1.15; font-weight: 700; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.value small { display: block; margin-top: 3px; font-size: 14px; font-weight: 400; letter-spacing: 0; line-height: 1.4; color: #45455f; }
.next { line-height: 1.5; color: #33334a; }
.next strong { display: block; font-weight: 600; color: #17172b; }
button { min-height: 44px; padding: 0 18px; border: 0; border-radius: 13px; background: #2b4dff; color: #fff; font: inherit; font-size: 15px; font-weight: 600; cursor: pointer; }
button:hover { background: #1c3ce6; }
button:focus-visible { outline: 3px solid #17172b; outline-offset: 2px; }
@media (min-width: 981px) {
  .detail { grid-template-columns: 1fr 1fr; column-gap: 28px; align-items: start; }
  .act { grid-column: 2; grid-row: 1 / 3; gap: 10px; }
  .value { font-size: 22px; }
  button { justify-self: start; min-width: 200px; }
}
@media (min-width: 1240px) {
  .detail { grid-template-columns: 1fr 0.85fr 1.3fr; }
  .act { grid-column: 3; grid-row: 1; }
  .value { padding-top: 6px; }
}
</style>

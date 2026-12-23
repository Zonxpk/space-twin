<script setup>
import { computed, ref } from "vue";
import { ACCESS_EMAIL, accessMail } from "../access.js";

const dialog = ref(null);
const link = ref(null);
const property = ref("");
const copied = ref(false);
const mail = computed(() => accessMail(property.value));

function open() {
  copied.value = false;
  dialog.value.showModal();
}
async function copy() {
  try {
    await navigator.clipboard.writeText(ACCESS_EMAIL);
    copied.value = true;
  } catch {
    copied.value = false;
  }
}
defineExpose({ open });
</script>

<template>
  <dialog ref="dialog" aria-labelledby="access-title" @click.self="dialog.close()">
    <div class="card">
      <button class="close" type="button" aria-label="Close" @click="dialog.close()">×</button>
      <h2 id="access-title">Request access</h2>
      <p>Space Twin is a prototype. This writes an email to Pakawat Smutkun. You press send in your own mail app.</p>
      <form @submit.prevent="link.click()">
        <label>
          <span>Property <small>optional</small></span>
          <input v-model="property" type="text" name="property" maxlength="200" autofocus autocomplete="organization" placeholder="Mall or company" />
        </label>
        <a ref="link" class="send" :href="mail">Write the email</a>
      </form>
      <div class="direct">
        <span>No mail app? Write to <b>{{ ACCESS_EMAIL }}</b></span>
        <button type="button" @click="copy"><span aria-live="polite">{{ copied ? "Copied" : "Copy address" }}</span></button>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
dialog { width: min(480px, calc(100% - 32px)); max-height: calc(100dvh - 32px); margin: auto; padding: 0; border: 0; border-radius: 26px; background: #fff; color: #17172b; box-shadow: 0 34px 100px rgba(20, 12, 60, 0.35); }
dialog::backdrop { background: rgba(23, 18, 50, 0.45); backdrop-filter: blur(10px); }
dialog[open] { animation: rise 260ms cubic-bezier(0.25, 0.9, 0.3, 1); }
@keyframes rise { from { opacity: 0; transform: translateY(18px); } }
.card { position: relative; padding: 34px; }
h2, p { margin: 0; }
h2 { padding-right: 44px; font-size: 38px; line-height: 1; font-weight: 600; letter-spacing: -0.04em; color: #0b0b0f; }
.card > p { margin: 14px 0 24px; font-size: 16px; line-height: 1.5; color: #45455a; }
.card b { font-weight: 650; color: #17172b; overflow-wrap: anywhere; }
form { display: grid; gap: 16px; }
label { display: grid; gap: 7px; font-size: 14px; font-weight: 600; }
label small { font-size: 13px; font-weight: 400; color: #55556c; }
label input { box-sizing: border-box; width: 100%; height: 50px; padding: 0 14px; border: 1.5px solid #8b8aa0; border-radius: 13px; background: #fff; color: inherit; font: inherit; font-size: 16px; font-weight: 400; }
label input::placeholder { color: #6c6a80; }
.send { display: grid; place-items: center; min-height: 50px; padding: 0 24px; border: 0; border-radius: 13px; background: #2b4dff; color: #fff; font: inherit; font-size: 16px; font-weight: 600; text-decoration: none; }
.send:hover { background: #1c3ce6; }
.direct { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px 14px; margin-top: 18px; font-size: 14px; line-height: 1.45; color: #55556c; }
.direct button { min-height: 44px; padding: 0 14px; border: 0; border-radius: 11px; background: #f0eff7; color: #2340d8; font: inherit; font-weight: 600; cursor: pointer; }
.direct button:hover { background: #e4e2f1; }
.close { position: absolute; top: 22px; right: 22px; width: 44px; height: 44px; border: 0; border-radius: 50%; background: #f0eff7; color: #45455a; font: inherit; font-size: 24px; line-height: 1; cursor: pointer; }
.close:hover { background: #e4e2f1; }
.send:focus-visible, .close:focus-visible, label input:focus-visible, .direct button:focus-visible { outline: 3px solid #2b4dff; outline-offset: 2px; }
@media (max-width: 480px) { .card { padding: 26px 20px 22px; } h2 { font-size: 32px; } }
@media (prefers-reduced-motion: reduce) { dialog[open] { animation: none; } }
</style>

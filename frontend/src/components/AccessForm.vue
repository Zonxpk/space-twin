<script setup>
import { nextTick, ref } from "vue";
import { requestAccess } from "../access.js";

const dialog = ref(null);
const done = ref(null);
const email = ref("");
const property = ref("");
const trap = ref(false);
/** "idle", "sending", "sent" or "failed" */
const state = ref("idle");

function open() {
  if (state.value === "sent") {
    state.value = "idle";
    email.value = property.value = "";
  }
  dialog.value.showModal();
}
async function send() {
  if (state.value === "sending") return;
  state.value = "sending";
  try {
    await requestAccess({ email: email.value.trim(), property: property.value.trim(), trap: trap.value });
    state.value = "sent";
    await nextTick();
    done.value.focus();
  } catch {
    state.value = "failed";
  }
}
defineExpose({ open });
</script>

<template>
  <dialog ref="dialog" aria-labelledby="access-title" @click.self="dialog.close()">
    <div class="card">
      <button class="close" type="button" aria-label="Close" @click="dialog.close()">×</button>
      <template v-if="state !== 'sent'">
        <h2 id="access-title">Request access</h2>
        <p>Space Twin is a prototype. Leave your email and the property you look after.</p>
        <form @submit.prevent="send">
          <label>
            <span>Email</span>
            <input v-model="email" type="email" name="email" required autofocus autocomplete="email" placeholder="you@company.com" />
          </label>
          <label>
            <span>Property <small>optional</small></span>
            <input v-model="property" type="text" name="property" maxlength="200" autocomplete="organization" placeholder="Mall or company" />
          </label>
          <input v-model="trap" class="trap" type="checkbox" name="botcheck" tabindex="-1" aria-hidden="true" />
          <p v-if="state === 'failed'" class="failed" role="alert">That did not send. Try again in a moment.</p>
          <button class="send" type="submit" :aria-disabled="state === 'sending'">{{ state === "sending" ? "Sending" : state === "failed" ? "Try again" : "Send request" }}</button>
          <p class="where">This goes to Pakawat Smutkun by email, through <a href="https://web3forms.com" target="_blank" rel="noopener">Web3Forms</a>.</p>
        </form>
      </template>
      <template v-else>
        <h2 id="access-title" ref="done" tabindex="-1">Request sent.</h2>
        <p>Any reply will go to <b>{{ email }}</b>.</p>
        <button class="send" type="button" @click="dialog.close()">Done</button>
      </template>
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
h2:focus { outline: none; }
.card > p { margin: 14px 0 24px; font-size: 16px; line-height: 1.5; color: #45455a; }
.card b { font-weight: 650; color: #17172b; overflow-wrap: anywhere; }
form { display: grid; gap: 16px; }
label { display: grid; gap: 7px; font-size: 14px; font-weight: 600; }
label small { font-size: 13px; font-weight: 400; color: #55556c; }
label input { box-sizing: border-box; width: 100%; height: 50px; padding: 0 14px; border: 1.5px solid #8b8aa0; border-radius: 13px; background: #fff; color: inherit; font: inherit; font-size: 16px; font-weight: 400; }
label input::placeholder { color: #6c6a80; }
.trap { display: none; }
.send { min-height: 50px; padding: 0 24px; border: 0; border-radius: 13px; background: #2b4dff; color: #fff; font: inherit; font-size: 16px; font-weight: 600; cursor: pointer; }
.send:hover { background: #1c3ce6; }
.send[aria-disabled="true"] { background: #6b7fe8; cursor: progress; }
.failed { padding: 11px 13px; border-radius: 11px; background: #ffe6ea; color: #8f1730; font-size: 14px; line-height: 1.4; font-weight: 500; }
.where { font-size: 13px; line-height: 1.45; color: #55556c; }
.where a { color: #2340d8; }
.close { position: absolute; top: 22px; right: 22px; width: 44px; height: 44px; border: 0; border-radius: 50%; background: #f0eff7; color: #45455a; font: inherit; font-size: 24px; line-height: 1; cursor: pointer; }
.close:hover { background: #e4e2f1; }
.send:focus-visible, .close:focus-visible, label input:focus-visible, a:focus-visible { outline: 3px solid #2b4dff; outline-offset: 2px; }
@media (max-width: 480px) { .card { padding: 26px 20px 22px; } h2 { font-size: 32px; } }
@media (prefers-reduced-motion: reduce) { dialog[open] { animation: none; } }
</style>

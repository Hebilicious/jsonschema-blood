<script setup lang="ts" vapor>
import { exhibit } from "../src/exhibits/visible.ts";
import { nextTick, ref, shallowRef } from "vue";
import Playground from "../src/components/Playground.vue";
import Stamp from "../src/components/Stamp.vue";
import Tabs from "../src/components/Tabs.vue";
import { repository } from "../src/nav.ts";
import { data } from "../src/home.data.ts";
import type { Input } from "../src/playground.ts";
import { useVoice } from "../src/sound.ts";

defineOptions({
  __page: {
    title: "jsonschema for Blood",
    description: "A JSON Schema Draft 2020-12 validator written in Blood, with regex as its only dependency.",
    frontmatter: {},
    headings: [],
  },
});

const Suite = exhibit("suite", () => import("../src/components/Suite.vue"));
const Numbers = exhibit("numbers", () => import("../src/components/Numbers.vue"));
const References = exhibit("references", () => import("../src/components/References.vue"));

const install = ref(0);
const copy = ref("Copy");
const play = useVoice();
const test = shallowRef<Input>();
async function copyInstall() {
  const tab = install.value;
  const code = document.querySelector("#install [aria-hidden=false] code")!;
  try {
    await navigator.clipboard.writeText(code.textContent);
    if (tab === install.value) copy.value = "Copied";
    play("stamp");
  } catch {
    if (tab !== install.value) return;
    document.getSelection()?.selectAllChildren(code);
    copy.value = "Select text";
  }
}
async function openTest(input: Input) {
  test.value = input;
  await nextTick();
  const editor = document.querySelector<HTMLElement>('#playground textarea[aria-label="Value"]');
  editor?.focus({ preventScroll: true });
  editor?.closest("[data-unit]")?.scrollIntoView({ block: "center" });
}
</script>

<template>
  <section class="hero">
    <div class="intro">
      <h1>jsonschema<span class="sr"> for Blood</span></h1>
      <p>Check JSON against a schema in <mark>Blood</mark>. Find out which value is wrong and which rule it broke.</p>
      <small>JSON Schema Draft 2020-12 · 1 dependency · v{{ data.version }}</small>
    </div>
    <Stamp />
    <div class="install" data-unit>
      <div class="tools">
        <Tabs id="install" name="Install" v-model="install" :labels="['package.blood', 'Terminal']" @choose="copy = 'Copy'" />
        <button class="secondary" aria-live="polite" @click="copyInstall">{{ copy }}</button>
      </div>
      <div id="install" role="tabpanel" :aria-labelledby="'install-' + install">
        <div v-for="(code, i) in data.install" :key="i" :aria-hidden="i !== install" v-html="code"></div>
      </div>
      <a href="/docs/">Get started →</a>
    </div>
  </section>
  <section id="playground">
    <div class="heading">
      <h2>Playground</h2>
      <p>Edit the schema or the value, and the result follows as you type. The validator is <a :href="repository + '/blob/main/site/playground/wasm/playground.blood'">written in Blood ↗</a> and runs here as WebAssembly. The rest of this page is TypeScript.</p>
      <a href="/docs/validation/">Validation →</a>
    </div>
    <Playground :test="test" />
  </section>
  <section id="numbers">
    <div class="heading">
      <h2>Prices stay exact</h2>
      <p>JavaScript stores 19.99 as a float, which is slightly off. jsonschema compares the decimal digits.</p>
      <a href="/docs/compliance/#numbers">Numbers →</a>
    </div>
    <Numbers />
  </section>
  <section id="references">
    <div class="heading">
      <h2>Schemas can share rules</h2>
      <p>An order refers to a customer, and a customer to an address. The error shows the path it took.</p>
      <a href="/docs/registry/">Registry →</a>
    </div>
    <References />
  </section>
  <section id="suite">
    <div class="heading">
      <h2>Every required test passes</h2>
      <p>These are the official JSON Schema tests. Blood checks every value, here in your browser. TypeScript only compares its answers with the expected ones.<br>
        <a href="/docs/formats/">5 of the 19 formats are not checked.</a>
      </p>
      <a href="/docs/compliance/">Compliance →</a>
    </div>
    <Suite @open="openTest" />
  </section>
</template>

<script setup lang="ts" vapor>
import { exhibit } from "../src/exhibits/visible.ts";
import { ref, shallowRef } from "vue";
import Playground from "../src/components/Playground.vue";
import Stamp from "../src/components/Stamp.vue";
import Tabs from "../src/components/Tabs.vue";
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
const Formats = exhibit("formats", () => import("../src/components/Formats.vue"));
const References = exhibit("references", () => import("../src/components/References.vue"));

const install = ref(0);
const copy = ref("copy");
const play = useVoice();
const test = shallowRef<Input>();
async function copyInstall() {
  const tab = install.value;
  const source = document.querySelector("#install code")!.textContent;
  try {
    await navigator.clipboard.writeText(source);
    if (tab === install.value) copy.value = "copied";
    play("stamp");
  } catch {
    copy.value = "select text";
  }
}
function openTest(input: Input) {
  test.value = input;
  document.querySelector<HTMLElement>("#playground textarea")?.focus({ preventScroll: true });
  document.getElementById("playground")?.scrollIntoView();
}
const count = (n: number) => n.toLocaleString("en-US");
</script>

<template>
  <section class="hero">
    <div class="intro">
      <h1>jsonschema<span class="sr"> for Blood</span></h1>
      <p>A JSON Schema <mark>Draft 2020-12</mark> validator written in Blood. It passes {{ data.sheets[0].passed === data.sheets[0].total ? "all " : "" }}{{ count(data.sheets[0].passed) }} required tests of the official suite, and <code>regex</code> is its only dependency.</p>
    </div>
    <Stamp />
    <div class="install">
      <Tabs id="install" name="install" v-model="install" :labels="['package.blood', 'terminal']" @choose="copy = 'copy'" />
      <div id="install" role="tabpanel" :aria-labelledby="'install-' + install">
        <div v-html="data.install[install]"></div>
        <button aria-live="polite" @click="copyInstall">{{ copy }}</button>
      </div>
      <div class="actions"><a href="/docs/">get started ↗</a><a href="#playground">try it ↓</a></div>
    </div>
  </section>
  <section id="playground" class="row">
    <div class="rail">
      <h2>try it</h2>
      <p>the package runs in your browser as WebAssembly. what you type stays here.</p>
      <p>tested with Blood 0.0.21.</p>
      <a href="/docs/validation/">validation ↗</a>
    </div>
    <Playground :test="test" />
  </section>
  <section id="suite" class="row">
    <div class="rail">
      <h2>the official suite</h2>
      <p>{{ count(data.sheets[0].passed) }} of {{ count(data.sheets[0].total) }} required tests pass across {{ data.sheets[0].files.length }} files.</p>
      <p>{{ data.sheets[1].passed }} of {{ data.sheets[1].total }} format tests pass for the {{ data.formats.length }} formats the package checks.</p>
      <a href="/docs/compliance/">coverage ↗</a>
    </div>
    <Suite @open="openTest" />
  </section>
  <section id="numbers" class="row">
    <div class="rail">
      <h2>numbers</h2>
      <p>jsonschema compares the digits in the JSON text. JavaScript rounds them to the nearest number it can store.</p>
    </div>
    <Numbers />
  </section>
  <section id="formats" class="row">
    <div class="rail">
      <h2>formats</h2>
      <p>by default, a format is a note on a string. turn on <code>format_assertion</code> to check it.</p>
      <a href="/docs/formats/">formats ↗</a>
    </div>
    <Formats />
  </section>
  <section id="references" class="row">
    <div class="rail">
      <h2>$ref</h2>
      <p>one schema can refer to another. the registry holds the documents in memory.</p>
      <a href="/docs/registry/">registry ↗</a>
    </div>
    <References />
  </section>
</template>

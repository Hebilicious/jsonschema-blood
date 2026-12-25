<script setup lang="ts" vapor>
import { computed, onMounted, ref, watch } from "vue";
import { copyCodeOnClick } from "vaporpress/behaviors";
import { RouterView, usePage } from "vaporpress/client";
import PageFooter from "./components/PageFooter.vue";
import { docs, repository } from "./nav.ts";
import { useSound } from "./sound.ts";

const page = usePage();
const inDocs = computed(() => page.value.path.startsWith("/docs/"));
const expanded = ref(false);
const { enabled, toggle, stamp } = useSound();

watch(() => page.value.path, () => {
  expanded.value = false;
  stamp();
  addCopyButtons();
}, { flush: "post" });

onMounted(() => {
  addCopyButtons();
  copyCodeOnClick({
    button: ".copy",
    code: (button) => button.parentElement?.querySelector("code"),
    copied(button, copied) {
      button.textContent = copied ? "Copied" : "Copy";
      if (copied) stamp();
    },
  });
});

function addCopyButtons() {
  if (!navigator.clipboard) return;
  for (const pre of document.querySelectorAll(".prose pre.shiki")) {
    if (pre.querySelector(".copy")) continue;
    const button = document.createElement("button");
    button.className = "copy";
    button.textContent = "Copy";
    button.setAttribute("aria-live", "polite");
    pre.prepend(button);
  }
}
</script>

<template>
  <svg width="0" height="0" class="bs-ink-defs" aria-hidden="true">
    <filter id="bs-ink" x="-6%" y="-6%" width="112%" height="112%" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.025 0.0325" numOctaves="2" seed="3" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="1.9" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <filter id="bs-stamp-ink" x="-12%" y="-25%" width="124%" height="150%" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.055 0.085" numOctaves="2" seed="7" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="3.4" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <filter id="bs-stamp-ink-2" x="-12%" y="-25%" width="124%" height="150%" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.055 0.085" numOctaves="2" seed="19" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="3.4" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <filter id="bs-stamp-ink-3" x="-12%" y="-25%" width="124%" height="150%" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.055 0.085" numOctaves="2" seed="31" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="3.4" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <filter id="bs-stamp-ink-4" x="-12%" y="-25%" width="124%" height="150%" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.055 0.085" numOctaves="2" seed="43" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="3.4" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
  </svg>
  <div class="bs-ink-grain" aria-hidden="true"></div>
  <div class="bs-ink-grain bs-ink-paper" aria-hidden="true"></div>
  <a class="skip" href="#content">Skip to content</a>
  <header>
    <a class="brand" href="/"><img src="/favicon.svg" width="32" height="32" alt="">jsonschema</a>
    <nav aria-label="Site">
      <a href="/docs/" :aria-current="inDocs ? 'true' : undefined">Docs</a>
      <a :href="repository">GitHub <span aria-hidden="true">↗</span></a>
      <button class="sound" aria-label="Sound effects" :aria-pressed="enabled" @click="toggle">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M3 9h4l5-4v14l-5-4H3z"/>
          <path v-if="enabled" d="M16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>
          <path v-else d="m16 10 5 5m0-5-5 5"/>
        </svg>
      </button>
    </nav>
  </header>
  <div :class="{ docs: inDocs }">
    <nav v-if="inDocs" class="chapters" aria-label="Documentation">
      <button :aria-expanded="expanded" aria-controls="chapters" @click="expanded = !expanded">
        Documentation <span aria-hidden="true">{{ expanded ? "−" : "+" }}</span>
      </button>
      <div id="chapters">
        <a v-for="link in docs" :key="link.path" :href="link.path" :aria-current="page.path === link.path ? 'page' : undefined" @click="expanded = false">{{ link.title }}</a>
      </div>
    </nav>
    <main id="content" tabindex="-1" :class="{ prose: page.path !== '/' }"><RouterView /><PageFooter v-if="inDocs" /></main>
  </div>
  <footer><a href="/docs/">Docs</a><a href="/llms.txt">llms.txt</a><a :href="repository">GitHub ↗</a><a :href="repository + '/blob/main/LICENSE'">MIT license ↗</a></footer>
</template>

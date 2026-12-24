<script setup lang="ts" vapor>
import { computed } from "vue";
import { RouterView, usePage } from "vaporpress/client";
import { docs, repository } from "./nav.ts";

const page = usePage();
const inDocs = computed(() => page.value.path.startsWith("/docs/"));
</script>

<template>
  <a class="skip" href="#content">Skip to content</a>
  <header>
    <a href="/">jsonschema</a>
    <nav aria-label="Site"><a href="/docs/">Docs</a> <a :href="repository">GitHub</a></nav>
  </header>
  <nav v-if="inDocs" aria-label="Documentation">
    <a v-for="link in docs" :key="link.path" :href="link.path" :aria-current="page.path === link.path ? 'page' : undefined">{{ link.title }}</a>
  </nav>
  <main id="content"><RouterView /></main>
  <footer><a :href="repository">Source</a> MIT</footer>
</template>

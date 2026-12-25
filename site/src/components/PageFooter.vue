<script setup lang="ts" vapor>
import { computed } from "vue";
import { usePage } from "vaporpress/client";
import { docs, repository } from "../nav.ts";

const page = usePage();
const index = computed(() => docs.findIndex((link) => link.path === page.value.path));
const previous = computed(() => docs[index.value - 1]);
const next = computed(() => docs[index.value + 1]);
</script>

<template>
  <div class="page-end">
    <p>
      <a :href="`${repository}/edit/main/site/${page.file}`">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-4-4L4 16zM13.5 6.5l4 4"/></svg>Edit page
      </a>
      <a :href="`${repository}/issues/new?title=${encodeURIComponent('Docs: ' + page.title)}`">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.5V13m0 3.5v.01"/></svg>Report issue
      </a>
    </p>
    <nav aria-label="Pages">
      <a v-if="previous" :href="previous.path" rel="prev"><span aria-hidden="true">←</span><span>Previous<b>{{ previous.title }}</b></span></a>
      <a v-if="next" :href="next.path" rel="next"><span>Next<b>{{ next.title }}</b></span><span aria-hidden="true">→</span></a>
    </nav>
  </div>
</template>

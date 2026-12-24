<script setup lang="ts" vapor>
import { computed } from "vue";
import { data } from "../home.data.ts";
import type { Input } from "../playground.ts";
import type { Range } from "../json-locate.ts";

const props = defineProps<{ input: Input; compact?: boolean; schemaMark?: Range; valueMark?: Range; validate?: boolean; registry?: boolean }>();
const escape = (s: string) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
function literal(text: string, range?: Range) {
  let hashes = 2;
  for (const match of text.matchAll(/"##+/g)) hashes = Math.max(hashes, match[0].length);
  const fence = "#".repeat(hashes);
  const body = range
    ? escape(text.slice(0, range.start)) + "<mark>" + escape(text.slice(range.start, range.end)) + "</mark>" + escape(text.slice(range.end))
    : escape(text);
  return fence + '"' + (props.compact ? body.replace(/\r?\n[ \t]*/g, " ") : body) + '"' + fence;
}
const code = computed(() => {
  const { formats, schema, value, documents } = props.input;
  const source = props.registry ? data.registry : documents ? (formats ? data.remoteStrict : data.remote) : props.validate
    ? formats ? data.assertFormats : data.validate
    : formats ? data.strict : data.simple;
  return source.replace(/##"(SCHEMA|VALUE|DOCUMENTS)"##/g, (_, name) =>
    name === "DOCUMENTS" ? literal(documents!) : name === "SCHEMA" ? literal(schema, props.schemaMark) :
      literal(value, props.valueMark ?? { start: 0, end: value.length }));
});
</script>

<template>
  <div class="blood" v-html="code"></div>
</template>

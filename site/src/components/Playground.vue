<script setup lang="ts" vapor>
import { computed, onMounted, ref, watch } from "vue";
import wasmUrl from "../../playground/playground.wasm?url";
import { createValidator, fromHash, lineAndColumn, toHash, type Input, type Report, type Validate } from "../playground.ts";
import { data as examples } from "../playground.data.ts";

const first = examples[0]!;
const schema = ref(first.schema);
const value = ref(first.value);
const formats = ref(first.formats);
const report = ref<Report>(first.report);
const failure = ref("");
const copied = ref(false);
const input = computed<Input>(() => ({ schema: schema.value, value: value.value, formats: formats.value }));

let validator: Promise<Validate> | undefined;
const load = () =>
  (validator ??= WebAssembly.compileStreaming(fetch(wasmUrl)).then(createValidator).catch((error: unknown) => {
    validator = undefined;
    throw error;
  }));

async function check() {
  try {
    const validate = await load();
    report.value = validate(input.value);
    failure.value = "";
  } catch (error) {
    failure.value = `The validator did not run: ${error instanceof Error ? error.message : String(error)}`;
  }
}

function show(next: Input) {
  schema.value = next.schema;
  value.value = next.value;
  formats.value = next.formats;
}

async function share() {
  history.replaceState(history.state, "", toHash(input.value));
  await navigator.clipboard.writeText(location.href);
  copied.value = true;
}

watch(input, () => {
  copied.value = false;
  void check();
});

onMounted(() => {
  const shared = fromHash(location.hash);
  if (!shared) return;
  show(shared);
  document.getElementById("playground")?.scrollIntoView();
});
</script>

<template>
  <div class="playground">
    <div class="examples">
      <button v-for="example in examples" :key="example.name" type="button" :aria-pressed="example.schema === schema && example.value === value" @click="show(example)">{{ example.name }}</button>
    </div>
    <label>Schema<textarea v-model="schema" spellcheck="false" autocapitalize="off" autocomplete="off" @focus="load().catch(() => {})"></textarea></label>
    <label>Value<textarea v-model="value" spellcheck="false" autocapitalize="off" autocomplete="off" @focus="load().catch(() => {})"></textarea></label>
    <label><input v-model="formats" type="checkbox"> Check formats</label>
    <button type="button" @click="share">{{ copied ? "Link copied" : "Copy link" }}</button>
    <div class="report" role="status">
      <p v-if="failure">{{ failure }}</p>
      <p v-else-if="'syntax' in report">The {{ report.syntax.input }} is not valid JSON at {{ lineAndColumn(report.syntax.input === "schema" ? schema : value, report.syntax.at) }}: expected {{ report.syntax.expected }}</p>
      <p v-else-if="'schemaError' in report">The schema does not compile. <code>{{ report.schemaError.path || "(root)" }}</code> {{ report.schemaError.message }}</p>
      <template v-else>
        <p>{{ report.result.valid ? "Valid" : "Not valid" }}</p>
        <ul v-if="report.result.errors">
          <li v-for="error in report.result.errors" :key="error.instanceLocation + error.keywordLocation"><code>{{ error.instanceLocation || "(root)" }}</code> {{ error.error }} <code>{{ error.keywordLocation }}</code></li>
        </ul>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts" vapor>
import { computed, onMounted, ref, watch } from "vue";
import wasmUrl from "../../playground/playground.wasm?url";
import { createValidator, fromHash, lineAndColumn, toHash, type Input, type Report, type Validate } from "../playground.ts";
import { data as examples } from "../playground.data.ts";

const first = examples[0]!;
const schema = ref(first.schema);
const value = ref(first.value);
const formats = ref(first.formats);
const state = ref<Report | { readonly loading: true } | { readonly failure: string }>(first.report);
const copied = ref(false);
const input = computed<Input>(() => ({ schema: schema.value, value: value.value, formats: formats.value }));

let loading: Promise<Validate> | undefined;
let validate: Validate | undefined;
const load = () =>
  (loading ??= WebAssembly.compileStreaming(fetch(wasmUrl)).then(
    (module) => (validate = createValidator(module)),
    (error: unknown) => {
      loading = undefined;
      throw error;
    },
  ));

async function check() {
  const asked = input.value;
  try {
    if (!validate) {
      state.value = { loading: true };
      await load();
    }
    if (asked === input.value && validate) state.value = validate(asked);
  } catch (error) {
    if (asked === input.value) state.value = { failure: `The validator did not run: ${error instanceof Error ? error.message : String(error)}` };
  }
}

function show(next: Input) {
  schema.value = next.schema;
  value.value = next.value;
  formats.value = next.formats;
}

async function share() {
  const shared = input.value;
  history.replaceState(history.state, "", toHash(shared));
  const written = await navigator.clipboard.writeText(location.href).then(() => true, () => false);
  copied.value = written && shared === input.value;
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
    <div class="tools">
      <div class="examples">
        <button v-for="example in examples" :key="example.name" type="button" :aria-pressed="example.schema === schema && example.value === value && example.formats === formats" @click="show(example)">{{ example.name }}</button>
      </div>
      <label><input v-model="formats" type="checkbox"> Check formats</label>
      <button type="button" @click="share">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="M9 9l5-5a4.25 4.25 0 0 1 6 6l-5 5M15 15l-5 5a4.25 4.25 0 0 1-6-6l5-5M8 16l8-8"/>
        </svg>
        {{ copied ? "Link copied" : "Copy link" }}
      </button>
    </div>
    <div class="editors">
      <label>
        <span>Schema</span>
        <textarea v-model="schema" spellcheck="false" autocapitalize="off" autocomplete="off"
          :aria-invalid="'schemaError' in state || ('syntax' in state && state.syntax.input === 'schema')"
          @focus="load().catch(() => {})"></textarea>
      </label>
      <label>
        <span>Value</span>
        <textarea v-model="value" spellcheck="false" autocapitalize="off" autocomplete="off"
          :aria-invalid="'syntax' in state && state.syntax.input === 'value'"
          @focus="load().catch(() => {})"></textarea>
      </label>
    </div>
    <div class="report" role="status">
      <p v-if="'loading' in state" class="loading">Loading the validator</p>
      <p v-else-if="'failure' in state">{{ state.failure }}</p>
      <p v-else-if="'syntax' in state"><strong>The {{ state.syntax.input }} is not valid JSON</strong> at {{ lineAndColumn(state.syntax.input === "schema" ? schema : value, state.syntax.at) }}: expected {{ state.syntax.expected }}</p>
      <p v-else-if="'schemaError' in state"><strong>The schema does not compile.</strong> <code>{{ state.schemaError.path || "(root)" }}</code> {{ state.schemaError.message }}</p>
      <template v-else>
        <p class="verdict" :class="{ valid: state.result.valid }">
          <svg viewBox="0 0 48 32" fill="none" stroke="currentColor" stroke-width="4" aria-hidden="true">
            <path d="M14 3h-2q-5 0-5 5v5l-3 3 3 3v5q0 5 5 5h2M34 3h2q5 0 5 5v5l3 3-3 3v5q0 5-5 5h-2"/>
            <path v-if="state.result.valid" d="m15 15 6 6 12-12"/>
            <path v-else d="m17 9 14 14m0-14L17 23"/>
          </svg>{{ state.result.valid ? "Valid" : "Not valid" }}
        </p>
        <ul v-if="state.result.errors">
          <li v-for="(error, index) in state.result.errors" :key="index">
            <code>{{ error.instanceLocation || "(root)" }}</code>
            <span>{{ error.error }}</span>
            <code>{{ error.keywordLocation }}</code>
          </li>
        </ul>
      </template>
    </div>
  </div>
</template>

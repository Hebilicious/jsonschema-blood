<script setup lang="ts" vapor>
import { computed, onMounted, ref, watch } from "vue";
import Blood from "./Blood.vue";
import Tabs from "./Tabs.vue";
import { jsonTokens } from "../json-tokens.ts";
import { locate } from "../json-locate.ts";
import { useVoice } from "../sound.ts";
import JsonEditor from "./JsonEditor.vue";
import { fromHash, lineAndColumn, toHash, type BasicError, type Input, type Report, type Validator } from "../playground.ts";
import { loadValidator } from "../validator.ts";
import { data as examples } from "../playground.data.ts";

const props = defineProps<{ test?: Input }>();
const play = useVoice();
const selected = ref(0);
const documents = ref<string>();
const pointed = ref<BasicError>();
const focused = ref<BasicError>();
const marked = computed(() => pointed.value ?? focused.value);
const first = examples[0]!;
const schema = ref(first.schema);
const value = ref(first.value);
const formats = ref(first.formats);
const state = ref<Report | { readonly loading: true } | { readonly failure: string }>(first.report);
const copied = ref(false);
const input = computed<Input>(() => ({ schema: schema.value, value: value.value, formats: formats.value, documents: documents.value }));

const valueMark = computed(() => marked.value && locate(value.value, marked.value.instanceLocation));
const schemaMark = computed(() => {
  const error = marked.value;
  if (!error) return;
  const fragment = error.absoluteKeywordLocation?.split("#")[1];
  let path = error.keywordLocation;
  if (fragment !== undefined) {
    try { path = decodeURIComponent(fragment); } catch { path = error.keywordLocation; }
  }
  const range = locate(schema.value, path);
  if (!range) return;
  const tokens = jsonTokens(schema.value.slice(0, range.start)).filter(t => t.kind !== "plain");
  const key = tokens.at(-2);
  if (key?.kind !== "key" || tokens.at(-1)?.text !== ":") return range;
  const start = schema.value.lastIndexOf(key.text, range.start - 1);
  return { start, end: start + key.text.length };
});

function point(error: BasicError, focus = false) {
  if (marked.value !== error) play("tick");
  if (focus) focused.value = error;
  else pointed.value = error;
}

let validator: Validator | undefined;
const load = async () => (validator ??= await loadValidator());

async function check() {
  const asked = input.value;
  try {
    if (!validator) {
      state.value = { loading: true };
      await load();
    }
    if (asked === input.value && validator) state.value = validator.validate(asked);
  } catch (error) {
    if (asked === input.value) state.value = { failure: `The validator did not run: ${error instanceof Error ? error.message : String(error)}` };
  }
}

function show(next: Input) {
  documents.value = next.documents;
  schema.value = next.schema;
  value.value = next.value;
  formats.value = next.formats;
}

async function share() {
  const shared = input.value;
  history.replaceState(history.state, "", toHash(shared) + (shared.documents ? "&suite=true" : ""));
  const written = await navigator.clipboard?.writeText(location.href).then(() => true, () => false);
  copied.value = written && shared === input.value;
}

watch(input, () => {
  focused.value = pointed.value = undefined;
  copied.value = false;
  void check();
});

watch(() => props.test, test => {
  if (test) {
    selected.value = 0;
    show(test);
  }
});

onMounted(async () => {
  const shared = fromHash(location.hash);
  if (!shared) return;
  if (new URLSearchParams(location.hash.slice(1)).get("suite") === "true") {
    const before = input.value;
    try {
      const { loadSuite } = await import("../suite.ts");
      const suite = await loadSuite();
      if (before === input.value) show({ ...shared, documents: suite.documents });
    } catch {
      if (before === input.value) state.value = { failure: "the suite did not load." };
    }
  } else show(shared);
  document.getElementById("playground")?.scrollIntoView();
});
</script>

<template>
  <div class="playground">
    <div class="tools">
      <Tabs name="examples" id="example" v-model="selected" :labels="examples.map(e => e.name)" @choose="i => show(examples[i])" />
      <label><input v-model="formats" type="checkbox"> Check formats</label>
      <button type="button" @click="share">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="M9 9l5-5a4.25 4.25 0 0 1 6 6l-5 5M15 15l-5 5a4.25 4.25 0 0 1-6-6l5-5M8 16l8-8"/>
        </svg>
        {{ copied ? "Link copied" : "Copy link" }}
      </button>
    </div>
    <div id="example" role="tabpanel" :aria-labelledby="'example-' + selected">
      <p class="cue">edit either side. <b>▸</b> point at an error.</p>
      <div class="editors">
        <label>
          <span>Schema</span>
          <JsonEditor v-model="schema" :mark="schemaMark" :invalid="'schemaError' in state || ('syntax' in state && state.syntax.input === 'schema')" @focus="load().catch(() => {})" />
        </label>
        <label>
          <span>Value</span>
          <JsonEditor v-model="value" :mark="valueMark" :invalid="'syntax' in state && state.syntax.input === 'value'" @focus="load().catch(() => {})" />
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
              <button @pointerenter="point(error)" @focus="point(error, true)" @click="point(error, true)" @pointerleave="pointed = undefined" @blur="focused = undefined">
                <code>{{ error.instanceLocation || "(root)" }}</code>
                <span>{{ error.error }}</span>
                <code>{{ error.keywordLocation }}</code>
              </button>
            </li>
          </ul>
        </template>
      </div>
      <Blood :input="input" :compact="'result' in state" :schema-mark="schemaMark" :value-mark="valueMark" validate />
    </div>
  </div>
</template>

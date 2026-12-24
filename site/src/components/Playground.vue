<script setup lang="ts" vapor>
import { computed, onMounted, ref, watch } from "vue";
import { data } from "../home.data.ts";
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
const side = ref(1);
const index = ref(0);
const preset = ref(true);
const documents = ref<string>();
const pointed = ref<BasicError>();
const focused = ref<BasicError>();
const pinned = ref<BasicError>();
const marked = computed(() => pointed.value ?? focused.value ?? pinned.value);
const first = examples[0]!;
const schema = ref(first.schema);
const value = ref(first.value);
const formats = ref(first.formats);
const state = ref<Report | { readonly loading: true } | { readonly failure: string }>(first.report);
const copied = ref(false);
const shown = 3;
const from = computed(() => index.value - index.value % shown);
const errors = computed(() => "result" in state.value ? state.value.result.errors ?? [] : []);
const hint = computed(() => preset.value && selected.value === 0 && !formats.value && value.value === first.value);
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
    if (asked === input.value) state.value = { failure: `Could not run the validator: ${error instanceof Error ? error.message : String(error)}` };
  }
}

function show(next: Input, example = false) {
  preset.value = example;
  side.value = 1;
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

watch(index, i => { pinned.value = errors.value[i]; });

const same = (a: Input, b: Input) => a.schema === b.schema && a.value === b.value && a.formats === b.formats && a.documents === b.documents;

watch(input, () => {
  pinned.value = focused.value = pointed.value = undefined;
  index.value = 0;
  copied.value = false;
  const known = examples.find((example) => same(example, input.value));
  if (known) state.value = known.report;
  else void check();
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
  document.getElementById("playground")?.scrollIntoView();
  if (new URLSearchParams(location.hash.slice(1)).get("suite") === "true") {
    const before = input.value;
    state.value = { loading: true };
    try {
      const { loadSuite } = await import("../suite.ts");
      const suite = await loadSuite();
      if (before === input.value) show({ ...shared, documents: suite.documents });
    } catch {
      if (before === input.value) state.value = { failure: "Could not load the tests" };
    }
  } else show(shared);
});
</script>

<template>
  <div class="playground" @pointerenter="load().catch(() => {})">
    <div data-unit>
      <div class="tools">
        <Tabs name="examples" id="example" v-model="selected" :labels="examples.map(e => e.name)" @choose="i => show(examples[i], true)" />
        <label><input v-model="formats" type="checkbox"> Check formats</label>
        <button class="secondary" type="button" @click="share">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="M9 9l5-5a4.25 4.25 0 0 1 6 6l-5 5M15 15l-5 5a4.25 4.25 0 0 1-6-6l5-5M8 16l8-8"/>
          </svg>
          {{ copied ? "Link copied" : "Copy link" }}
        </button>
      </div>
      <div id="example" role="tabpanel" :aria-labelledby="'example-' + selected">
        <Tabs name="Editor" id="editors" v-model="side" :labels="['Schema', 'Value']" />
        <div class="editors" id="editors" role="group" aria-label="Schema and value" :class="{ schema: !side, imported: !preset }">
          <label>
            <span>Schema</span><span class="edit" aria-hidden="true">✎ edit</span>
            <JsonEditor v-model="schema" name="Schema" :mark="schemaMark" :invalid="'schemaError' in state || ('syntax' in state && state.syntax.input === 'schema')" @focus="load().catch(() => {})" />
          </label>
          <label>
            <span>Value</span><span class="edit" aria-hidden="true">✎ edit</span>
            <JsonEditor v-model="value" name="Value" :mark="valueMark" :invalid="'syntax' in state && state.syntax.input === 'value'" @focus="load().catch(() => {})" />
          </label>
          <p class="hint"><span v-if="hint">ship_date is not a real date. Turn on Check formats to catch it.</span></p>
        </div>
        <div class="report" role="status">
          <p v-if="'loading' in state" class="loading">Loading the validator</p>
          <p v-else-if="'failure' in state">{{ state.failure }}</p>
          <p v-else-if="'syntax' in state">Invalid JSON in the {{ state.syntax.input }}, {{ lineAndColumn(state.syntax.input === "schema" ? schema : value, state.syntax.at) }}: expected {{ state.syntax.expected }}</p>
          <p v-else-if="'schemaError' in state">Invalid schema at {{ state.schemaError.path || "(root)" }}: {{ state.schemaError.message }}</p>
          <template v-else>
            <div class="verdict">
              <span class="imprint" :class="{ valid: state.result.valid }">{{ state.result.valid ? "Valid" : "Invalid" }}</span>
              <div class="pages" :class="{ some: errors.length > 1, many: errors.length > shown }">
                <button aria-label="Previous error" @click="index = (index + errors.length - 1) % errors.length">←</button>
                {{ index + 1 }}/{{ errors.length || 1 }}
                <button aria-label="Next error" @click="index = (index + 1) % errors.length">→</button>
              </div>
            </div>
            <div v-if="errors.length" class="errors">
              <button v-for="(error, i) in errors.slice(from, from + shown)" :key="i" :class="{ current: index === from + i }"
                @pointerenter="point(error)" @focus="point(error, true)" @click="pinned = error" @pointerleave="pointed = undefined" @blur="focused = undefined">
                <span>{{ error.instanceLocation || "(root)" }}</span>
                <span>{{ error.error }}</span>
                <span :title="error.keywordLocation"><bdi>{{ error.keywordLocation }}</bdi></span>
              </button>
            </div>
          </template>
        </div>
      </div>
    </div>
    <div class="blood">
      <div :aria-hidden="formats" v-html="data.simple"></div>
      <div :aria-hidden="!formats" v-html="data.strict"></div>
    </div>
  </div>
</template>

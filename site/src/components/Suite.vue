<script setup lang="ts" vapor>
import { computed, ref, shallowRef, watch, onUnmounted } from "vue";
import { data } from "../home.data.ts";
import { loadValidator } from "../validator.ts";
import { loadSuite, runGroup, type Suite } from "../suite.ts";
import { useVoice } from "../sound.ts";
import type { Input } from "../playground.ts";
import Tabs from "./Tabs.vue";
import Blood from "./Blood.vue";

const emit = defineEmits<{ open: [input: Input] }>();
const tab = ref(0);
const active = ref(0);
const sheet = computed(() => data.sheets[tab.value]!);
const play = useVoice();
const run = shallowRef<{ passes: boolean[]; ms: number }>();
const suite = shallowRef<Suite>();
const status = ref("");
const wave = ref<SVGElement>();
let sweep: Animation | undefined;
let beat: number | undefined;
let request = 0;
const columns = computed(() => tab.value ? 45 : 64);
const layout = computed(() => {
  const slots: number[] = [];
  const cells: number[] = [];
  const files = sheet.value.files.map(count => {
    let path = "";
    for (let i = 0; i < count; i++) {
      const slot = slots.length;
      cells.push(slot);
      slots.push(cells.length - 1);
      path += `M${slot % columns.value * 12 + 6} ${Math.floor(slot / columns.value) * 12 + 2}v8`;
    }
    slots.push(-1);
    return path;
  });
  return { cells, slots, files, rows: Math.ceil(cells.at(-1)! / columns.value) };
});
const group = computed(() => {
  let end = 0;
  return sheet.value.files.findIndex(count => (end += count) > active.value);
});
const point = computed(() => {
  const slot = layout.value.cells[active.value]!;
  return { x: slot % columns.value * 12, y: Math.floor(slot / columns.value) * 12 };
});
const failures = computed(() => run.value?.passes.flatMap((pass, i) => pass ? [] : [layout.value.cells[i]!]) ?? []);
const cases = computed(() => {
  const source = suite.value;
  if (!source) return;
  return source.groups.filter(g => g.formats === Boolean(tab.value)).flatMap(g =>
    g.tests.map((test, i) => ({
      file: g.file, group: g.name, test,
      input: { schema: g.schema, value: g.values[i]!, formats: g.formats, documents: g.schema.includes("localhost:1234") ? source.documents : undefined },
    })));
});
const selected = computed(() => cases.value?.[active.value] ?? sheet.value.first);
const verdict = ref<boolean>();
const actual = computed(() => {
  if (verdict.value !== undefined) return verdict.value;
  if (active.value === 0 && !run.value) {
    const report = sheet.value.first.report;
    if ("result" in report) return report.result.valid;
  }
  return undefined;
});

const outcome = computed(() => {
  const pass = run.value?.passes[active.value] ?? (actual.value === selected.value.test.valid);
  if (run.value && !pass && actual.value === undefined) return "failed";
  return actual.value === undefined ? "checking" : (pass ? "pass" : "failed") + " · " + (actual.value ? "accepted" : "refused");
});
async function inspect() {
  const index = active.value;
  const mode = tab.value;
  verdict.value = undefined;
  try {
    const [raw, validator] = await Promise.all([loadSuite(), loadValidator()]);
    suite.value = raw;
    if (index !== active.value || mode !== tab.value) return;
    const report = validator.validate(selected.value.input);
    if ("result" in report) verdict.value = report.result.valid;
    else status.value = "the schema did not compile.";
  } catch {
    if (index === active.value && mode === tab.value) status.value = "could not load the tests.";
  }
}
function stop() {
  sweep?.cancel();
  clearInterval(beat);
}
onUnmounted(() => { request++; stop(); });
watch(tab, () => {
  request++;
  stop();
  active.value = 0;
  status.value = "";
  run.value = undefined;
  verdict.value = undefined;
});
watch(active, inspect);

async function check() {
  stop();
  const token = ++request;
  status.value = "loading";
  try {
    const [raw, validator] = await Promise.all([loadSuite(), loadValidator()]);
    if (request !== token) return;
    suite.value = raw;
    const groups = raw.groups.filter(g => g.formats === Boolean(tab.value));
    const start = performance.now();
    const results = groups.map(g => runGroup(validator, raw, g));
    const ms = performance.now() - start;
    run.value = { ms, passes: results.flat() };
    status.value = "";
    void inspect();
    play("wave");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let n = 0;
    beat = window.setInterval(() => {
      if (++n > 11 || document.hidden) clearInterval(beat);
      else play("wave", n);
    }, 85);
    sweep = wave.value!.animate([{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0)" }], { duration: 960 });
    sweep.onfinish = stop;
  } catch {
    if (request === token) status.value = "could not run the tests.";
  }
}
function pick(event: PointerEvent | MouseEvent) {
  const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
  const col = Math.floor((event.clientX - box.left) / box.width * columns.value);
  const row = Math.floor((event.clientY - box.top) / box.height * layout.value.rows);
  const index = layout.value.slots[row * columns.value + col];
  if (index === undefined || index < 0) return false;
  active.value = index;
  return true;
}
function key(e: KeyboardEvent) {
  const slot = layout.value.cells[active.value]!;
  const step = e.key === "ArrowUp" ? -columns.value : columns.value;
  const target = layout.value.slots[slot + step];
  const vertical = target === -1 ? layout.value.slots[slot + step + 1] : target;
  const next = { ArrowLeft: active.value - 1, ArrowRight: active.value + 1, ArrowUp: vertical, ArrowDown: vertical, Home: 0, End: sheet.value.total - 1 }[e.key];
  if (next === undefined) return;
  e.preventDefault();
  active.value = Math.min(sheet.value.total - 1, Math.max(0, next));
}
async function open(e?: MouseEvent) {
  if (e?.detail && !pick(e)) return;
  const index = active.value;
  const mode = tab.value;
  if (!cases.value) await inspect();
  const test = cases.value?.[index];
  if (test && mode === tab.value) emit("open", test.input);
}
</script>

<template>
  <div>
    <Tabs id="tests" name="tests" v-model="tab" :labels="['required', 'formats']" />
    <div role="tabpanel" id="tests" :aria-labelledby="'tests-' + tab">
      <p class="cue">one punch per test. <button @click="check"><b>▸</b> run it.</button></p>
      <div class="stock">
        <button class="sheet" aria-describedby="case" :aria-label="`test ${active + 1} of ${sheet.total}. use arrow keys to choose, enter to open.`"
          @pointermove="pick" @keydown="key" @click="open">
          <svg :viewBox="`0 0 ${columns * 12} ${layout.rows * 12}`" preserveAspectRatio="none" aria-hidden="true">
            <g id="perforations" stroke-width="6" stroke="currentColor">
              <path v-for="(d, i) in layout.files" :key="i" :d="d" :opacity="i % 2 ? .63 : 1"/>
            </g>
            <path :d="layout.files[group]" stroke="#e5d5bd" stroke-width="7"/>
            <g ref="wave" :opacity="run ? 1 : 0">
              <use href="#perforations" color="#ff4059"/>
              <g v-for="s in failures" :key="s" :transform="`translate(${s % columns * 12} ${Math.floor(s / columns) * 12})`">
                <rect width="12" height="12" fill="#090909"/>
                <path d="M1 1l10 10m0-10L1 11" stroke="white" stroke-width="3"/>
              </g>
            </g>
            <g :transform="`translate(${point.x} ${point.y})`">
              <rect x="-2" y="-2" width="16" height="16" fill="none" stroke="#fff" stroke-width="1.75"/>
              <rect v-if="!run" x="2" y="2" width="8" height="8" fill="#ff4059"/>
            </g>
          </svg>
        </button>
      </div>
      <div class="result" role="status">
        <span v-if="status">{{ status }}</span>
        <span v-else-if="run"><mark>{{ (run.passes.length - failures.length).toLocaleString("en-US") }} / {{ run.passes.length.toLocaleString("en-US") }}</mark> passed · {{ run.ms.toFixed(1) }} ms validation</span>
        <span v-else>{{ sheet.total.toLocaleString("en-US") }} tests · {{ sheet.files.length }} files</span>
        <button class="link" @click="open()">open in playground ↑</button>
      </div>
      <div class="case" id="case">
        <span>{{ selected.file }}.json</span> / {{ selected.group }}<br>
        <strong>{{ outcome }}</strong> · {{ selected.test.name }}
      </div>
      <Blood :input="selected.input" />
    </div>
  </div>
</template>

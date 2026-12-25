<script setup lang="ts" vapor>
import { computed, ref, shallowRef, watch, onUnmounted } from "vue";
import { data } from "../home.data.ts";
import { loadValidator } from "../validator.ts";
import { loadSuite, runGroup, type Suite } from "../suite.ts";
import { useVoice } from "../sound.ts";
import type { Input } from "../playground.ts";
import Tabs from "./Tabs.vue";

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
const columns = computed(() => tab.value ? 52 : 64);
const count = (n: number) => n.toLocaleString("en-US");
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
  return { cells, slots, files, rows: Math.ceil((slots.length - 1) / columns.value) };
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
  if (!run.value && actual.value === undefined) return "";
  const pass = run.value?.passes[active.value] ?? (actual.value === selected.value.test.valid);
  return pass ? "Passed: the value is " + (selected.value.test.valid ? "valid" : "invalid") : "Failed";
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
    else status.value = "Could not run the tests";
  } catch {
    if (index === active.value && mode === tab.value) status.value = "Could not load the tests";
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
watch(active, () => { if (!run.value) void inspect(); });

async function check() {
  stop();
  const token = ++request;
  status.value = "Running";
  let loaded = false;
  try {
    const [raw, validator] = await Promise.all([loadSuite(), loadValidator()]);
    if (request !== token) return;
    suite.value = raw;
    loaded = true;
    const groups = raw.groups.filter(g => g.formats === Boolean(tab.value));
    const start = performance.now();
    const results = groups.map(g => runGroup(validator, raw, g));
    const ms = performance.now() - start;
    run.value = { ms, passes: results.flat() };
    status.value = "";
    play("wave");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let n = 0;
    beat = window.setInterval(() => {
      if (++n > 11 || document.hidden) clearInterval(beat);
      else play("wave", n);
    }, 85);
    sweep = wave.value!.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 960 });
    sweep.onfinish = stop;
  } catch {
    if (request === token) status.value = loaded ? "Could not run the tests" : "Could not load the tests";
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
async function open() {
  const index = active.value;
  const mode = tab.value;
  if (!cases.value) await inspect();
  const test = cases.value?.[index];
  if (test && index === active.value && mode === tab.value) emit("open", test.input);
}
</script>

<template>
  <div class="testing" data-unit>
    <div class="tools">
      <Tabs id="tests" name="Tests" v-model="tab" :labels="['Required', 'Formats']" />
      <div class="pages">
        <button aria-label="Previous test" @click="active = (active + sheet.total - 1) % sheet.total">←</button>
        <button aria-label="Next test" @click="active = (active + 1) % sheet.total">→</button>
      </div>
    </div>
    <div role="tabpanel" id="tests" :aria-labelledby="'tests-' + tab">
      <p class="cue">One square is one test.</p>
      <div class="stock">
        <button class="sheet" aria-describedby="case" :aria-label="`Test ${active + 1} of ${sheet.total}. Use arrow keys to choose, Enter to open.`"
          @pointermove="pick" @keydown="key" @click="$event.detail ? pick($event) : open()">
          <svg :viewBox="`0 0 ${columns * 12} ${layout.rows * 12}`" preserveAspectRatio="none" aria-hidden="true">
            <g id="perforations" stroke-width="8" stroke="currentColor">
              <path v-for="(d, i) in layout.files" :key="i" :d="d" :opacity="i % 2 ? .72 : 1"/>
            </g>
            <path :d="layout.files[group]" stroke="#e5d5bd" stroke-width="7"/>
            <g ref="wave" :opacity="run ? 1 : 0">
              <use href="#perforations" color="#dc1f3a"/>
              <g v-for="s in failures" :key="s" :transform="`translate(${s % columns * 12} ${Math.floor(s / columns) * 12})`">
                <rect width="12" height="12" fill="#090909"/>
                <path d="M1 1l10 10m0-10L1 11" stroke="white" stroke-width="3"/>
              </g>
            </g>
            <g :transform="`translate(${point.x} ${point.y})`">
              <rect x="-2" y="-2" width="16" height="16" fill="none" stroke="#fff" stroke-width="2.5"/>
              <rect v-if="!run" x="2" y="2" width="8" height="8" fill="#dc1f3a"/>
            </g>
          </svg>
        </button>
      </div>
      <button class="primary" @click="check"><span>Run {{ count(sheet.total) }} tests</span></button>
      <div class="summary" role="status">
        <span v-if="status">{{ status }}</span>
        <span v-else-if="run">{{ count(run.passes.length - failures.length) }} of {{ count(run.passes.length) }} passed in {{ run.ms.toFixed(1) }} ms</span>
        <span v-else>{{ count(sheet.total) }} tests in {{ sheet.files.length }} files</span>
      </div>
      <div class="case" id="case" role="status">
        <strong>{{ selected.file }}.json</strong>
        <span>{{ selected.group }}</span>
        <span>{{ selected.test.name }}</span>
        <b>{{ outcome }}</b>
      </div>
      <button class="secondary" @click="open()">Open in the playground ↑</button>
    </div>
  </div>
</template>

<script setup lang="ts" vapor>
import { onMounted, onUnmounted, ref, shallowRef } from "vue";
import { useVoice } from "../sound.ts";
import { slip } from "../exhibits/inputs.ts";
import type { Report } from "../playground.ts";
import { loadValidator } from "../validator.ts";

const play = useVoice();
const tool = ref<HTMLElement>();
const surface = ref<HTMLCanvasElement>();
const model = ref<SVGSVGElement>();
const fields = [
  { key: "sku", values: ["abc-7", "ABC-7"], rule: "three capitals, a dash, digits" },
  { key: "price", values: [19.999, 19.99], rule: "a multiple of 0.01" },
];
const choices = ref([0, 0]);
const result = shallowRef<Extract<Report, { result: unknown }>["result"]>();
const message = ref("");
let request = 0;
let slam: Animation | undefined;
let visible = false;
let observer: IntersectionObserver;
let size: ResizeObserver;

onMounted(() => {
  async function texture() {
    if (!visible) return;
    const { engrave } = await import("../exhibits/engrave.ts");
    if (visible && model.value && surface.value) await engrave(model.value, surface.value);
  }
  size = new ResizeObserver(texture);
  observer = new IntersectionObserver(([entry]) => {
    visible = entry!.isIntersecting;
    if (visible) size.observe(model.value!);
    else {
      size.disconnect();
      slam?.finish();
    }
  });
  observer.observe(tool.value!);
});
onUnmounted(() => {
  request++;
  visible = false;
  observer.disconnect();
  size.disconnect();
  slam?.cancel();
});

function change(i: number) {
  request++;
  slam?.cancel();
  result.value = undefined;
  message.value = "";
  choices.value[i] = 1 - choices.value[i]!;
  play("paper");
}
async function press() {
  const token = ++request;
  slam?.cancel();
  result.value = undefined;
  message.value = "Loading the validator";
  try {
    const validator = await loadValidator();
    if (token !== request) return;
    const value = Object.fromEntries(fields.map((field, i) => [field.key, field.values[choices.value[i]!]]));
    const report = validator.validate({ schema: JSON.stringify(slip), value: JSON.stringify(value), formats: false });
    if (!("result" in report)) throw Error();
    const print = () => {
      if (token !== request) return;
      result.value = report.result;
      message.value = "";
      if (visible) play("stamp");
    };
    if (!visible || matchMedia("(prefers-reduced-motion: reduce)").matches) return print();
    const impact = "translateY(31%) rotate(-4deg) scaleY(.96)";
    slam = tool.value!.animate([{ transform: "translateY(-4%)" }, { transform: impact }], { duration: 125, easing: "ease-in" });
    slam.onfinish = () => {
      print();
      if (visible && token === request) slam = tool.value!.animate([{ transform: impact }, { transform: "translateY(-4%)", offset: .7 }, { transform: "none" }], { duration: 260, easing: "ease-out" });
    };
  } catch (error) {
    if (token === request) message.value = "Could not run the validator: " + String(error);
  }
}
</script>

<template>
  <div class="bench" data-unit>
    <svg width="0" height="0" style="position:absolute" aria-hidden="true">
        <defs>
          <filter id="grain" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="3" result="noise"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="linear" slope="5" intercept="-2"/><feFuncG type="linear" slope="5" intercept="-2"/><feFuncB type="linear" slope="5" intercept="-2"/></feComponentTransfer><feComposite in2="SourceGraphic" operator="in"/><feBlend in2="SourceGraphic" mode="overlay"/></filter>
          <filter id="press" x="-6%" y="-8%" width="112%" height="116%" color-interpolation-filters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency=".42" numOctaves="3" seed="11" result="grain"/>
            <feDisplacementMap in="SourceGraphic" in2="grain" scale="2.4" xChannelSelector="R" yChannelSelector="G" result="print"/>
            <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  13 0 0 0 -3.3"/>
            <feComposite in="print" operator="in"/>
          </filter>
        </defs>
    </svg>
    <button class="head" aria-label="Rubber stamp" @click="press">
      <span ref="tool">
          <svg ref="model" viewBox="96 4 368 316" aria-hidden="true">
            <defs>
              <radialGradient id="lacquer" cx=".28" cy=".18" r=".76">
                <stop stop-color="#fff"/><stop offset=".12" stop-color="#fff"/><stop offset=".23" stop-color="#bbb"/>
                <stop offset=".51" stop-color="#5e5e5e"/><stop offset=".72" stop-color="#171717"/><stop offset=".9" stop-color="#060606"/><stop offset="1" stop-color="#646464"/>
              </radialGradient>
              <linearGradient id="stem">
                <stop stop-color="#222"/><stop offset=".18" stop-color="#ddd"/><stop offset=".26" stop-color="#fff"/>
                <stop offset=".44" stop-color="#777"/><stop offset=".7" stop-color="#080808"/><stop offset=".87" stop-color="#222"/><stop offset="1" stop-color="#999"/>
              </linearGradient>
              <linearGradient id="wood" x2=".7" y2=".7">
                <stop stop-color="#fafafa"/><stop offset=".53" stop-color="#d1d1d1"/><stop offset="1" stop-color="#454545"/>
              </linearGradient>
              <pattern id="fibres" width="218" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(-15)">
                <path d="M0 3Q90 7 218 3M0 5Q74 11 218 5M0 14Q109 7 218 14M2 1H199" stroke="#111" stroke-width=".7" fill="none"/>
              </pattern>
            </defs>
            <g stroke="#111" stroke-linejoin="round" stroke-width="3">
              <path d="M115 240l99 57 231-62v13l-231 62-99-58z" fill="#dc1f3a"/>
              <path d="M112 220l102 59 234-63v19l-234 63-102-59z" fill="#141414" stroke="#aaa" stroke-width="1"/>
              <path d="M112 233l102 59 234-63" fill="none" stroke="#dc1f3a" stroke-width="2"/>
              <path d="M105 204l109 63 241-65v27l-241 65-109-63z" fill="#555"/>
              <path d="M105 204l109 63v27l-109-63z" fill="#ccc"/>
              <path d="M105 204l241-65 109 63-241 65z" fill="url(#wood)" stroke="#e5e5e5"/>
              <path d="M105 204l241-65 109 63-241 65v26l241-64v-27l-241 65z" fill="url(#fibres)" stroke-width="1"/>
              <path d="M109 212l105 61 238-64M109 225l105 61 238-64" stroke-width="1" fill="none"/>
              <path d="M122 204l223-59 94 56-224 60z" stroke="#f5f5f5" stroke-width="1" fill="none"/>
              <path d="M242 226l110-73 70 44-120 33z" fill="#0a0a0a" opacity=".84"/>
              <ellipse cx="280" cy="203" rx="78" ry="29" fill="#090909" stroke="#ddd" stroke-width="1"/>
              <path d="M207 198V186h146v12c0 34-146 34-146 0z" fill="url(#stem)"/>
              <ellipse cx="280" cy="186" rx="73" ry="26" fill="url(#wood)" stroke="#eee" stroke-width="2"/>
              <path d="M221 184c39-38 19-56 5-77h108c-16 21-34 39 5 77 0 27-118 27-118 0z" fill="url(#stem)"/>
              <path d="M223 180c16 22 98 22 114 0M230 174c18 16 82 16 100 0M238 160c18 11 66 11 84 0" stroke="#151515" stroke-width="2" fill="none"/>
              <path d="M230 172c18 16 82 16 100 0" stroke="#ccc" stroke-width="1.5" fill="none"/>
              <path d="M280 13c-86 0-98 58-66 89 28 27 46 31 66 31s38-4 66-31c32-31 20-89-66-89z" fill="url(#lacquer)" stroke="#999" stroke-width="1.5"/>
              <path d="M214 72Q213 29 277 23Q226 33 214 72M290 119Q338 111 358 67Q349 113 290 119" fill="white" stroke="none"/>
              <path d="M218 103Q280 145 342 103" stroke="#777" fill="none" stroke-width="1"/>
            </g>
          </svg>
          <canvas ref="surface" hidden aria-hidden="true"></canvas>
      </span>
    </button>
    <div class="slip paper">
      <div class="receipt">
        <span class="barcode"></span>
        <span v-if="result" class="imprint" :class="{ valid: result.valid }">{{ result.valid ? "Valid" : "Invalid" }}</span>
      </div>
      <button v-for="(field, i) in fields" :key="field.key" :class="{ wrong: result?.errors?.some(e => e.instanceLocation === '/' + field.key) }"
        :aria-pressed="!!choices[i]" @click="change(i)">
        <span>{{ field.key }}</span>
        <b>{{ field.values[choices[i]] }} <span aria-hidden="true">⇄</span></b>
        <span>{{ field.rule }}</span>
      </button>
    </div>
    <button class="primary" @click="press">Check the order</button>
    <p role="status">
      <span class="sr" v-if="result">{{ result.valid ? "Valid" : "Invalid" }}. </span>
      <span v-if="result?.valid">Every rule holds.</span>
      <span v-else-if="result">Click a red field to fix it, then check again.</span>
      <span v-else-if="message">{{ message }}</span>
      <span v-else>Two fields, two rules. Is this order valid?</span>
    </p>
  </div>
</template>

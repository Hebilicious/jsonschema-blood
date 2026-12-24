<script setup lang="ts" vapor>
import { onMounted, onUnmounted, ref } from "vue";
import { useVoice } from "../sound.ts";

const play = useVoice();
const tool = ref<HTMLElement>();
const surface = ref<HTMLCanvasElement>();
const model = ref<SVGSVGElement>();
const x = ref(0);
const prints = ref([{ id: 0, x: 0, angle: 0 }]);
let drag: { start: number; origin: number } | undefined;
let slam: Animation | undefined;
const id = ref(0);
let visible = false;
let observer: IntersectionObserver;
let size: ResizeObserver;
const limit = (n: number) => Math.max(-104, Math.min(104, Math.round(n)));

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
  observer.disconnect();
  size.disconnect();
  slam?.cancel();
});

function press() {
  slam?.cancel();
  const position = x.value;
  const angle = Math.random() * 8 - 4;
  const print = () => {
    prints.value = [...prints.value.slice(-4), { x: position, angle, id: ++id.value }];
    if (visible) play("stamp");
  };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return print();
  const impact = `translateY(31%) rotate(${angle}deg) scaleY(.95)`;
  const head = tool.value!;
  slam = head.animate([
    { transform: "translateY(-3%) rotate(-3deg)" },
    { transform: impact, easing: "ease-out" },
  ], { duration: 104, easing: "ease-in" });
  slam.onfinish = () => {
    print();
    if (visible) slam = head.animate([{ transform: impact }, { transform: "translateY(-3%)", offset: .76 }, { transform: "none" }], { duration: 290, easing: "ease-out" });
  };
}
function grab(e: PointerEvent) {
  if (e.button !== 0 || !e.isPrimary) return;
  (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  drag = { start: e.clientX, origin: x.value };
}
function move(e: PointerEvent) {
  if (!drag || !e.isPrimary) return;
  x.value = limit(drag.origin + (e.clientX - drag.start) * 560 / (e.currentTarget as HTMLElement).clientWidth);
}
function release(e: PointerEvent) {
  if (!drag || !e.isPrimary) return;
  move(e);
  drag = undefined;
  press();
}
function key(e: KeyboardEvent) {
  if (e.key === " " || e.key === "Enter") {
    e.preventDefault();
    if (!e.repeat) press();
    return;
  }
  const next = { ArrowLeft: -13, ArrowDown: -13, ArrowRight: 13, ArrowUp: 13, Home: -208, End: 208 }[e.key];
  if (next === undefined) return;
  e.preventDefault();
  x.value = limit(x.value + next);
}
</script>

<template>
  <div class="bench">
    <div class="press" tabindex="0" role="slider" aria-label="rubber stamp" aria-describedby="press-help"
      aria-valuemin="-104" aria-valuemax="104" :aria-valuenow="x" :aria-valuetext="x ? Math.abs(x) + (x > 0 ? ' right' : ' left') : 'centre'"
      @pointerdown="grab" @pointermove="move" @pointerup="release" @pointercancel="drag = undefined" @keydown="key" @click="!$event.detail && press()">
      <svg viewBox="0 0 560 470" aria-hidden="true">
        <defs>
          <filter id="grain" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="3" result="noise"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="linear" slope="5" intercept="-2"/><feFuncG type="linear" slope="5" intercept="-2"/><feFuncB type="linear" slope="5" intercept="-2"/></feComponentTransfer><feComposite in2="SourceGraphic" operator="in"/><feBlend in2="SourceGraphic" mode="overlay"/></filter>
          <filter id="rough" x="-10%" y="-20%" width="120%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency=".22" numOctaves="3" result="noise"/>
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="4" xChannelSelector="R" yChannelSelector="G"/>
          </filter>
          <filter id="press" x="-6%" y="-8%" width="112%" height="116%" color-interpolation-filters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency=".42" numOctaves="3" seed="11" result="grain"/>
            <feDisplacementMap in="SourceGraphic" in2="grain" scale="3.4" xChannelSelector="R" yChannelSelector="G" result="print"/>
            <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  13 0 0 0 -3.7"/>
            <feComposite in="print" operator="in"/>
          </filter>
          <g id="proof" fill="none" stroke="#fc354f">
            <rect x="-114" y="-53" width="228" height="106" rx="6" stroke-width="8"/>
            <rect x="-104" y="-43" width="208" height="86" rx="2" stroke-width="2"/>
            <path d="M-41-30h-9q-15 0-15 13v7q0 10-14 10 14 0 14 10v7q0 13 15 13h9M41-30h9q15 0 15 13v7q0 10 14 10-14 0-14 10v7q0 13-15 13h-9" stroke-width="12"/>
            <path d="M-31-2l21 21 40-41" stroke-width="17"/>
          </g>
        </defs>
        <path d="M42 54h18m-9-9v18m449-9h18m-9-9v18M42 408h18m-9-9v18m449-9h18m-9-9v18" stroke="#857d78"/>
        <g v-for="(print,i) in prints" :key="print.id" :transform="`translate(${280 + print.x} 367) rotate(${print.angle})`" :opacity=".46 ** (prints.length - i - 1)">
          <use href="#proof" transform="matrix(1 -.27 .9 .58 0 0)" filter="url(#press)"/>
        </g>
        <path :transform="`translate(${x} 0)`" stroke="#aaa39c" stroke-dasharray="2 5" opacity=".65" d="M113 250v117m102-60v122m232-212v150"/>
      </svg>
      <div class="head" :style="{ left: x / 5.6 + '%' }">
        <div ref="tool">
          <svg ref="model" viewBox="0 0 560 326" aria-hidden="true">
            <defs>
          <filter id="grain" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="3" result="noise"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="linear" slope="5" intercept="-2"/><feFuncG type="linear" slope="5" intercept="-2"/><feFuncB type="linear" slope="5" intercept="-2"/></feComponentTransfer><feComposite in2="SourceGraphic" operator="in"/><feBlend in2="SourceGraphic" mode="overlay"/></filter>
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
              <path d="M115 240l99 57 231-62v13l-231 62-99-58z" fill="#fb304a"/>
              <path d="M112 220l102 59 234-63v19l-234 63-102-59z" fill="#141414" stroke="#aaa" stroke-width="1"/>
              <path d="M112 233l102 59 234-63" fill="none" stroke="#ec324c" stroke-width="2"/>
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
        </div>
      </div>
    </div>
    <p class="cue" id="press-help"><b>▸</b> drag the stamp. press to print.<span class="sr"> use arrow keys to move and space to print.</span><span role="status" class="sr">{{ id }} prints</span></p>
  </div>
</template>

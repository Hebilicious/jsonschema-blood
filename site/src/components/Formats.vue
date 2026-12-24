<script setup lang="ts" vapor>
import { computed, ref, watch } from "vue";
import { data } from "../home.data.ts";
import { calendar, leap, formatInput } from "../exhibits/inputs.ts";
import { useReport } from "../exhibits/live.ts";
import { loadValidator } from "../validator.ts";
import { useVoice } from "../sound.ts";
import Blood from "./Blood.vue";
import Slider from "./Slider.vue";
import Tabs from "./Tabs.vue";

const tab = ref(0);
const year = ref(2024);
const page = ref(4);
const minute = ref(1439);
const text = ref("ada@example.org");
const format = ref("email");
const values = ref<boolean[]>([]);
const play = useVoice();
const date = computed(() => calendar(year.value, page.value));
const time = computed(() => leap(minute.value));
const input = computed(() => tab.value === 2 ? formatInput(format.value, text.value)
  : tab.value ? formatInput("time", time.value) : formatInput("date", date.value));
const result = useReport(input, data.date);
const leaf = ref<SVGElement>();
watch([page, year], () => {
  play("paper");
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    leaf.value?.animate([{ transform: "skewX(-6deg) scaleY(.82)" }, { transform: "none" }], { duration: 170, easing: "ease-out" });
  }
});
watch(minute, () => play("tick"));
watch([tab, text], async (_, __, cleanup) => {
  if (tab.value !== 2) return;
  let current = true;
  cleanup(() => { current = false; });
  values.value = [];
  try {
    const validator = await loadValidator();
    if (!current) return;
    values.value = data.formats.map(name => {
      const report = validator.validate(formatInput(name, text.value));
      if (!("result" in report)) throw Error();
      return report.result.valid;
    });
    play("wave");
  } catch {
    if (current) values.value = [];
  }
});
</script>

<template>
  <div>
    <Tabs id="format-check" name="formats" v-model="tab" :labels="['date', 'time', 'all ' + data.formats.length]" />
    <div id="format-check" role="tabpanel" :aria-labelledby="'format-check-' + tab">
      <p class="cue" v-if="!tab">february has a spare day in a leap year. <b>▸</b> drag the pages.</p>
      <p class="cue" v-else-if="tab === 1">a leap second falls at 23:59 UTC. <b>▸</b> turn the dial.</p>
      <p class="cue" v-else>one string against every format. <b>▸</b> type a value.</p>
      <div class="format-scene">
        <template v-if="tab === 0">
          <Slider v-model="page" name="calendar" :text="date" :max="5" :inset=".1">
            <svg viewBox="0 0 640 235" class="calendar" aria-hidden="true">
              <defs>
                <linearGradient id="leaf" x2=".2" y2="1">
                  <stop stop-color="#888"/><stop offset=".17" stop-color="#f5f2e8"/><stop offset=".8" stop-color="#dfdcd6"/><stop offset="1" stop-color="#aaa"/>
                </linearGradient>
                <linearGradient id="curl" x2=".65" y2=".7">
                  <stop stop-color="#262626"/><stop offset=".74" stop-color="#eee"/><stop offset="1" stop-color="#777"/>
                </linearGradient>
              </defs>
              <g filter="url(#grain)" transform="rotate(-5 320 123)">
                <path v-for="n in 7" :key="n" :transform="`translate(${7-n} ${(7-n)*2.3})`" d="M230 35h180v166H230z" fill="#aaa" stroke="#111"/>
                <path d="M230 35h180v127q-15 27-42 39H230z" fill="url(#leaf)"/>
                <path d="M230 35h180v23H230z" fill="#333" stroke="#bbb"/>
                <path d="M231 64h178" stroke="#090909" stroke-dasharray="3 4"/>
                <g v-for="n in 8" :key="n" :transform="`translate(${224 + n * 21} 46)`">
                  <circle r="6" fill="#000"/>
                  <path d="M1 0C-7 1-6-28 0-28Q6-28 6-12" stroke="black" fill="none" stroke-width="7"/>
                  <path d="M0 0C-7 1-6-28 0-28Q6-28 6-12" stroke="url(#curl)" fill="none" stroke-width="4"/>
                </g>
                <g ref="leaf" style="transform-origin: 320px 64px">
                  <text x="320" y="88" text-anchor="middle" letter-spacing="4" font-size="17" font-weight="600">{{ page === 5 ? 'MARCH' : 'FEBRUARY' }}</text>
                  <text x="316" y="185" text-anchor="middle" font-family="Anton" font-size="105">{{ date.slice(-2) }}</text>
                  <path d="M364 201q16-10 8-36 21 6 38-3-10 23-46 39" fill="url(#curl)" stroke="#555"/>
                </g>
              </g>
            </svg>
            <div class="days" aria-hidden="true">
              <span v-for="n in 6" :key="n" :class="{ chosen: n - 1 === page }">{{ calendar(year, n - 1).slice(-2) }}</span>
            </div>
          </Slider>
          <div class="switch">
            <button v-for="y in [2023, 2024]" :key="y" :aria-pressed="year === y" @click="year = y">{{ y }}</button>
          </div>
        </template>
        <template v-else-if="tab === 1">
          <Slider v-model="minute" name="UTC minute" :text="time" :max="1439" dial>
            <svg class="dial" viewBox="0 0 640 260" aria-hidden="true">
              <defs>
                <radialGradient id="rim">
                  <stop stop-color="#090909"/><stop offset=".66" stop-color="#333"/><stop offset=".69" stop-color="#fff"/>
                  <stop offset=".73" stop-color="#666"/><stop offset=".79" stop-color="#080808"/><stop offset=".89" stop-color="#777"/>
                  <stop offset=".91" stop-color="#fff"/><stop offset="1" stop-color="#333"/>
                </radialGradient>
              </defs>
              <g transform="translate(320 135)">
                <g filter="url(#grain)">
                  <circle r="101" fill="url(#rim)"/>
                  <circle r="94" stroke="#101010" stroke-width="10" stroke-dasharray="2 3" fill="none"/>
                  <circle r="67" fill="#171717" stroke="#777"/>
                </g>
                <path v-for="i in 49" :key="i" :transform="`rotate(${(i-25)*5.625})`" :d="(i-1)%6 ? 'M0 -107v-5' : 'M0 -107v-14'" stroke="#ccc" stroke-width="2"/>
                <path :transform="`rotate(${minute * 270 / 1439 - 135})`" fill="#ff4059" d="M-5-68V-94L0-109 5-94V-68z"/>
                <text y="5" text-anchor="middle" font-size="21" fill="#fff">{{ time }}</text>
                <text y="28" text-anchor="middle" font-size="12" fill="#bbb" letter-spacing="3">UTC</text>
              </g>
            </svg>
          </Slider>
          <div class="switch">
            <button v-for="m in [720, 1439]" :key="m" :aria-pressed="minute === m" @click="minute = m">{{ leap(m) }}</button>
          </div>
        </template>
        <div v-else class="all-formats">
          <input v-model="text" aria-label="string to check" spellcheck="false" autocomplete="off">
          <div>
            <button v-for="(name, i) in data.formats" :key="name" :aria-pressed="format === name" @click="format = name">
              <span :class="{ yes: values[i] }" :aria-label="values[i] === undefined ? 'checking' : values[i] ? 'accepted' : 'refused'">{{ values[i] === undefined ? '·' : values[i] ? '✓' : '×' }}</span>
              {{ name }}
            </button>
          </div>
        </div>
      </div>
      <div class="result">
        <span>{{ tab === 2 ? format : tab ? time : date }} <mark role="status" :class="result.label">{{ result.label }}</mark></span>
        <span v-if="tab === 2 && values.length">{{ values.filter(Boolean).length }} of {{ data.formats.length }} accepted</span>
      </div>
      <Blood :input="input" />
    </div>
  </div>
</template>

<script setup lang="ts" vapor>
import { computed, ref } from "vue";
import { data } from "../home.data.ts";
import { addressSchema, buyerSchema, order, orderSchema } from "../exhibits/inputs.ts";
import { useReport } from "../exhibits/live.ts";
import { locate } from "../json-locate.ts";
import { useVoice } from "../sound.ts";
import Blood from "./Blood.vue";

const cards = [
  { name: "order", key: "qty", rule: "minimum", clause: orderSchema.properties.qty.minimum, path: "/qty" },
  { name: "customer", key: "name", rule: "minLength", clause: buyerSchema.properties.name.minLength, path: "/buyer/name" },
  { name: "address", key: "zip", rule: "pattern", clause: addressSchema.properties.zip.pattern, path: "/buyer/ship/zip" },
];
const broken = ref(2);
const input = computed(() => order(broken.value));
const result = useReport(input, data.order);
const error = computed(() => result.value.error);
const depth = computed(() => error.value ? error.value.keywordLocation.split("/$ref/").length - 1 : -1);
const play = useVoice();
function toggle(index: number) {
  broken.value = broken.value === index ? -1 : index;
  play("thread", index);
}
function field(path: string) {
  const range = locate(input.value.value, path)!;
  return input.value.value.slice(range.start, range.end);
}
</script>

<template>
  <div>
    <p class="cue">each card holds a schema. <b>▸</b> break a field or mend it.</p>
    <div class="cards">
      <button v-for="(card, i) in cards" :key="card.key" :aria-label="`${card.name}, ${card.rule} ${card.clause}, ${card.key} = ${field(card.path)}`" :aria-pressed="broken === i" @click="toggle(i)">
        <svg viewBox="0 0 200 166" aria-hidden="true">
          <g filter="url(#grain)">
            <path d="M2 16L16 2H198V164H2Z" fill="#e2dfd5"/>
            <path d="M2 44h196M2 113h196M2 118h196" stroke="#6c6862"/>
            <path d="M11 125h178m-178 9h178m-178 9h178m-178 9h178" stroke="#73706c" stroke-width="6" stroke-dasharray="1 7"/>
            <path v-for="n in 22" :key="n" :d="`M${3+n*8} ${122+9*((n*n+3*n+i*7+n*i)%4)}v7`" stroke="#0a0909" stroke-width="4"/>
          </g>
          <text x="17" y="32" font-size="23" font-weight="600">{{ card.name }}</text>
          <text x="100" y="75" text-anchor="middle" font-size="19" font-weight="600" :fill="depth === i ? '#a00722' : '#111'">{{ card.rule }}</text>
          <text x="100" y="98" text-anchor="middle" font-size="19">{{ card.clause }}</text>
          <path v-if="depth === i" d="M36 81q61-4 128 0" stroke="#c40524" stroke-width="3" fill="none" filter="url(#rough)"/>
          <g v-for="x in [11,189]" :key="x">
            <circle :cx="x" cy="84" r="8" stroke="#222" fill="#aaa"/>
            <circle :cx="x" cy="84" r="5"/>
          </g>
        </svg>
        <span>{{ card.key }} = {{ field(card.path) }}</span>
      </button>
      <svg class="thread" viewBox="0 0 720 166" aria-hidden="true">
        <path v-for="(d, i) in ['M-8 68Q12 56 11 92q-6 20-11 3l11-3', 'M189 76c0-42 34-51 44-17s28 53 38 20', 'M449 89c-1 63 46 93 60 46s2-40 22-43']"
          :key="i" :d="d" :stroke="depth >= i ? '#ff2847' : '#733342'" stroke-width="3" fill="none"/>
      </svg>
    </div>
    <div class="result route" role="status">
      <mark :class="result.label">{{ result.label }}</mark>
      <span>{{ error?.keywordLocation }}</span>
    </div>
    <Blood :input="input" :value-mark="error && locate(input.value, error.instanceLocation)" registry />
  </div>
</template>

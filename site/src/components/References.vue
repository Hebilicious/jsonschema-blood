<script setup lang="ts" vapor>
import { computed, ref } from "vue";
import { data } from "../home.data.ts";
import { order } from "../exhibits/inputs.ts";
import { useReport } from "../exhibits/live.ts";
import { locate } from "../json-locate.ts";
import { useVoice } from "../sound.ts";

const cards = [
  { name: "order", key: "price", rule: "multipleOf 0.01", path: "/price" },
  { name: "customer", key: "name", rule: "minLength 1", path: "/customer/name" },
  { name: "address", key: "zip", rule: "pattern ^[0-9]{5}$", path: "/customer/address/zip" },
];
const broken = ref(2);
const input = computed(() => order(broken.value));
const result = useReport(input, data.order);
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
  <div class="registry">
    <div data-unit>
      <p class="cue">Click a card to break or fix its value.</p>
      <div class="cards">
        <button v-for="(card, i) in cards" :key="card.key" class="paper" :class="{ wrong: result.error?.instanceLocation === card.path }"
          :aria-pressed="broken === i" @click="toggle(i)">
          <strong>{{ card.name }}</strong>
          <b>{{ card.key }} = {{ field(card.path) }}</b>
          <span>{{ card.rule }}</span>
          <svg viewBox="0 0 200 38" aria-hidden="true">
            <path d="M8 6h184m-184 9h184m-184 9h184m-184 9h184" stroke="#73706c" stroke-width="6" stroke-dasharray="1 7"/>
            <path v-for="n in 22" :key="n" :d="`M${3+n*8} ${2+9*((n*n+3*n+i*7+n*i)%4)}v7`" stroke="#0a0909" stroke-width="4"/>
          </svg>
        </button>
        <svg class="thread" viewBox="0 0 720 166" preserveAspectRatio="none" aria-hidden="true">
          <path d="M187 80c0-60 42-58 44-19s33 62 42 22M447 83c0 62 53 94 63 43s15-55 23-43" stroke="#dc1f3a" stroke-width="3" fill="none"/>
        </svg>
      </div>
      <div class="route" role="status">
        <span :class="{ imprint: result.error || result.label === 'Valid', valid: result.label === 'Valid' }">{{ result.label }}</span>
        <span v-if="result.error">Path {{ result.error.keywordLocation }}</span>
        <span v-else-if="result.label === 'Valid'">All three schemas hold.</span>
      </div>
    </div>
    <div class="blood" v-html="data.registry"></div>
  </div>
</template>

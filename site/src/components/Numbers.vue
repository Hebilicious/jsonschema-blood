<script setup lang="ts" vapor>
import { computed, ref, watch } from "vue";
import { data } from "../home.data.ts";
import { measurement } from "../exhibits/inputs.ts";
import { useReport } from "../exhibits/live.ts";
import { useVoice } from "../sound.ts";
import Slider from "./Slider.vue";
import Tabs from "./Tabs.vue";

const tab = ref(0);
const steps = ref([20, 3]);
const step = computed({ get: () => steps.value[tab.value]!, set: n => { steps.value[tab.value] = n; } });
const max = computed(() => tab.value ? 6 : 40);
const input = computed(() => measurement(Boolean(tab.value), step.value));
const result = useReport(input, data.price);
const js = computed(() => tab.value ? Number(input.value.value) : Number(input.value.value) % .01);
const floatValid = computed(() => tab.value ? js.value <= 9007199254740992 : js.value === 0);
const jaw = computed(() => 96 + 576 * step.value / max.value);
const play = useVoice();
watch(step, n => play("tick", n));
</script>

<template>
  <div class="measure" data-unit>
    <div class="tools">
      <Tabs id="measure" name="Numbers" v-model="tab" :labels="['Price', 'Order number']" />
      <strong v-if="tab">maximum 9007199254740992</strong>
      <strong v-else>multipleOf 0.01</strong>
    </div>
    <div role="tabpanel" id="measure" :aria-labelledby="'measure-' + tab">
      <p class="cue">Drag the caliper.</p>
      <Slider v-model="step" :name="tab ? 'Order number' : 'Price'" :text="input.value" :max="max" :inset=".125">
        <span v-if="tab" class="reading integer">{{ input.value }}</span>
        <span v-else class="reading">{{ input.value }}</span>
        <svg viewBox="0 0 768 242" class="caliper" aria-hidden="true">
          <defs>
            <linearGradient id="steel" x2="0" y2="1">
              <stop stop-color="#fff"/><stop offset=".025" stop-color="#555"/><stop offset=".12" stop-color="#ddd"/>
              <stop offset=".65" stop-color="#aaa"/><stop offset=".69" stop-color="#282828"/><stop offset=".74" stop-color="#555"/>
              <stop offset=".85" stop-color="#aaa"/><stop offset=".95" stop-color="#333"/><stop offset="1" stop-color="#eee"/>
            </linearGradient>
            <linearGradient id="face" x2=".9" y2=".36">
              <stop stop-color="#aaa"/><stop offset=".32" stop-color="#fff"/><stop offset=".68" stop-color="#888"/><stop offset="1" stop-color="#333"/>
            </linearGradient>
            <pattern id="knurl" width="4" height="3" patternUnits="userSpaceOnUse"><path d="M0 0v3" stroke="#222" stroke-width="3"/></pattern>
            <g id="screw">
              <circle r="7" fill="url(#face)" stroke="#080808" stroke-width="2"/>
              <path d="M-4 -3L4 3" stroke="#111" stroke-width="2"/>
            </g>
          </defs>
          <g filter="url(#grain)">
            <path d="M64 85h688v65H64z" fill="url(#steel)"/>
            <path d="M28 25l20 29 8 29h21v80H61v60L29 196 13 154V93l20-17z" stroke="#aaa" fill="url(#face)"/>
            <path d="M32 39l9 47-19 12v55l15 39 21 21M61 163l-6 44" fill="none" stroke="#333"/>
            <use href="#screw" x="40" y="115"/>
            <use href="#screw" x="40" y="144"/>
            <g v-for="i in max + 1" :key="i" :transform="`translate(${96 + 576 * (i-1) / max} 87)`">
              <path :d="tab || (i - 1) % 5 === 0 ? 'M0 0v18' : 'M0 0v10'" stroke="#111" stroke-width="1.6"/>
              <text v-if="(tab || (i - 1) % 10 === 0) && Math.abs(i - 1 - step) * 576 / max > 96" y="34" text-anchor="middle" font-weight="600" font-size="15">{{ measurement(Boolean(tab), i - 1).value.slice(tab ? -2 : 0) }}</text>
            </g>
            <g :transform="`translate(${jaw} 0)`">
              <rect x="9" y="57" width="31" height="19" fill="url(#face)" stroke="#555"/>
              <rect x="9" y="57" width="31" height="19" fill="url(#knurl)"/>
              <path d="M10 76l9-28 19-23-3 51" fill="url(#face)" stroke="#ccc"/>
              <path fill="url(#face)" stroke="#eee" d="M-24 74h96v89l-19 3-14 29-39 28v-61h-24v-35h68V86h-68z"/>
              <path d="M-23 131h92v26h-92z" fill="url(#steel)"/>
              <path d="M-16 132v11m8-11v7m8-7v11m8-11v7m8-7v11m8-11v7m8-7v11m8-11v7" stroke="#111" stroke-width="1.5"/>
              <path d="M4 166v48l30-23 9-25z" stroke="#444" fill="none"/>
              <use href="#screw" x="58" y="92"/>
              <use href="#screw" x="58" y="119"/>
              <rect x="48" y="159" width="22" height="15" rx="3" fill="url(#steel)"/>
              <rect x="48" y="159" width="22" height="15" fill="url(#knurl)"/>
            </g>
          </g>
          <path :d="`M64 211H${jaw-3} M${jaw} 15V226`" stroke="#ff4059" stroke-width="1.7" stroke-dasharray="3 3"/>
          <path :transform="`translate(${jaw} 0)`" d="M-9 69H9L0 86zM-8 130H8L0 117zM-5 211l-9-5v10z" fill="#fc304c"/>
          <g :transform="`translate(${jaw} 48)`">
            <rect x="-34" y="-18" width="68" height="36" rx="4" fill="#ff566b" stroke="#090909" stroke-width="2"/>
            <path d="M-5-10v20M0-10v20M5-10v20M-15-6l-6 6 6 6M15-6l6 6-6 6" fill="none" stroke="#090909" stroke-width="3"/>
          </g>
        </svg>
      </Slider>
      <div class="compare" role="status">
        <div>jsonschema <span :class="{ imprint: result.label === 'Valid' || result.label === 'Invalid', valid: result.label === 'Valid' }">{{ result.label }}</span></div>
        <div>With floats <span class="imprint" :class="{ valid: floatValid }">{{ floatValid ? "Valid" : "Invalid" }}</span></div>
        <p v-if="tab">rounds to {{ js }}</p>
        <p v-else>{{ input.value }} % 0.01 = {{ js }}</p>
      </div>
    </div>
  </div>
</template>

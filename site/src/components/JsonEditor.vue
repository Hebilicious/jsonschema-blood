<script setup lang="ts" vapor>
import { computed, ref, watch } from "vue";
import { jsonTokens } from "../json-tokens.ts";
import type { Range } from "../json-locate.ts";

const props = defineProps<{ name: string; invalid: boolean; mark?: Range }>();
defineEmits<{ focus: [] }>();
const text = defineModel<string>({ required: true });
const editor = ref<HTMLElement>();
const tokens = computed(() => {
  let end = 0;
  let line = 0;
  return jsonTokens(text.value).map(token => {
    const start = end;
    end += token.text.length;
    const key = line + ":" + start + ":" + token.text;
    line += token.text.split("\n").length - 1;
    return { ...token, key, start, end };
  });
});
watch(() => props.mark, () => {
  const el = editor.value;
  const hit = el?.querySelector<HTMLElement>(".hit");
  if (!el || !hit) return;
  const top = hit.offsetTop;
  if (top < el.scrollTop || top + hit.offsetHeight > el.scrollTop + el.clientHeight) el.scrollTop = top - el.clientHeight / 3;
}, { flush: "post" });
</script>

<template>
  <div class="editor" ref="editor">
    <div class="layers">
      <pre aria-hidden="true"><span v-for="token in tokens" :key="token.key" :class="[token.kind, { hit: mark && token.start >= mark.start && token.end <= mark.end }]">{{ token.text }}</span></pre>
      <textarea v-model="text" :aria-label="name" spellcheck="false" autocapitalize="off" autocomplete="off" :aria-invalid="invalid" @focus="$emit('focus')"></textarea>
    </div>
  </div>
</template>

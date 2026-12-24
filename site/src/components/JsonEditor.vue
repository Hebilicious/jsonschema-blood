<script setup lang="ts" vapor>
import { computed, ref, watch } from "vue";
import { jsonTokens } from "../json-tokens.ts";
import type { Range } from "../json-locate.ts";

const props = defineProps<{ invalid: boolean; mark?: Range }>();
defineEmits<{ focus: [] }>();
const text = defineModel<string>({ required: true });
const editor = ref<HTMLElement>();
const tokens = computed(() => {
  let end = 0;
  return jsonTokens(text.value).map(token => {
    const start = end;
    end += token.text.length;
    return { ...token, start, end };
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
      <pre aria-hidden="true"><span v-for="token in tokens" :key="token.start" :class="[token.kind, { hit: mark && token.start >= mark.start && token.end <= mark.end }]">{{ token.text }}</span>{{ "\n" }}</pre>
      <textarea v-model="text" spellcheck="false" autocapitalize="off" autocomplete="off" :aria-invalid="invalid" @focus="$emit('focus')"></textarea>
    </div>
  </div>
</template>

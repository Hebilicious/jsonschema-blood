<script setup lang="ts" vapor>
import { computed } from "vue";
import { jsonTokens } from "../json-tokens.ts";

defineProps<{ invalid: boolean }>();
defineEmits<{ focus: [] }>();
const text = defineModel<string>({ required: true });
const tokens = computed(() => jsonTokens(text.value));
</script>

<template>
  <div class="editor">
    <div class="layers">
      <pre aria-hidden="true"><span v-for="(token, index) in tokens" :key="index" :class="token.kind">{{ token.text }}</span>{{ "\n" }}</pre>
      <textarea v-model="text" spellcheck="false" autocapitalize="off" autocomplete="off" :aria-invalid="invalid" @focus="$emit('focus')"></textarea>
    </div>
  </div>
</template>

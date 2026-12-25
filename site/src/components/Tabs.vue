<script setup lang="ts" vapor>
const props = defineProps<{ id: string; labels: readonly string[]; name: string }>();
const selected = defineModel<number>({ required: true });
const emit = defineEmits<{ choose: [index: number] }>();
function choose(index: number) {
  selected.value = index;
  emit("choose", index);
}
function navigate(event: KeyboardEvent, index: number) {
  const n = props.labels.length;
  const next = { ArrowLeft: (index + n - 1) % n, ArrowRight: (index + 1) % n, Home: 0, End: n - 1 }[event.key];
  if (next === undefined) return;
  event.preventDefault();
  choose(next);
  document.getElementById(props.id + "-" + next)?.focus();
}
</script>

<template>
  <div role="tablist" :aria-label="name">
    <button v-for="(label, i) in labels" :key="label" role="tab" :id="id + '-' + i" :aria-controls="id"
      :aria-selected="selected === i" :tabindex="selected === i ? 0 : -1"
      @click="choose(i)" @keydown="navigate($event, i)">{{ label }}</button>
  </div>
</template>

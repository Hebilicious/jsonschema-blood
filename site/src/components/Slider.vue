<script setup lang="ts" vapor>
const props = defineProps<{ name: string; text: string; max: number; inset?: number; dial?: boolean }>();
const step = defineModel<number>({ required: true });
function move(event: PointerEvent) {
  const el = event.currentTarget as HTMLElement;
  if (!el.hasPointerCapture(event.pointerId)) return;
  const box = el.getBoundingClientRect();
  const inset = props.inset ?? 0;
  let position = ((event.clientX - box.left) / box.width - inset) / (1 - 2 * inset);
  if (props.dial) {
    const x = event.clientX - box.left - box.width / 2;
    const y = event.clientY - box.top - box.height * 135 / 260;
    if (Math.hypot(x, y) < box.height * .1) return;
    position = .5 + Math.atan2(x, -y) / (1.5 * Math.PI);
  }
  step.value = Math.max(0, Math.min(props.max, Math.round(position * props.max)));
}
function start(event: PointerEvent) {
  if (!event.isPrimary || event.button !== 0) return;
  (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
  if (event.pointerType !== "touch") move(event);
}
function key(event: KeyboardEvent) {
  const n = step.value;
  const next = { ArrowLeft: n - 1, ArrowDown: n - 1, ArrowRight: n + 1, ArrowUp: n + 1, Home: 0, End: props.max }[event.key];
  if (next === undefined) return;
  event.preventDefault();
  step.value = Math.min(props.max, Math.max(0, next));
}
</script>

<template>
  <div role="slider" class="instrument" tabindex="0" :aria-label="name" aria-valuemin="0"
    :aria-valuemax="max" :aria-valuenow="step" :aria-valuetext="text"
    @keydown="key" @pointerdown="start" @pointermove="move" @pointerup="move">
    <slot />
  </div>
</template>

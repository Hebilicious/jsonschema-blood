import { onUnmounted, ref } from "vue";

export function useSound() {
  const enabled = ref(false);
  let context: AudioContext | undefined;

  function silence() {
    void context?.close();
    context = undefined;
  }

  function stamp() {
    if (!enabled.value || document.hidden) return;
    context ??= new AudioContext();
    const now = context.currentTime;
    const pulse = context.createOscillator();
    const volume = context.createGain();
    pulse.type = "triangle";
    pulse.frequency.setValueAtTime(460, now);
    pulse.frequency.exponentialRampToValueAtTime(82, now + 0.035);
    volume.gain.setValueAtTime(0, now);
    volume.gain.linearRampToValueAtTime(0.11, now + 0.002);
    volume.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
    pulse.connect(volume).connect(context.destination);
    pulse.start(now);
    pulse.stop(now + 0.12);
  }

  function onVisibilityChange() {
    if (document.hidden) silence();
  }

  function off() {
    enabled.value = false;
    document.removeEventListener("visibilitychange", onVisibilityChange);
    silence();
  }

  function toggle() {
    if (enabled.value) return off();
    enabled.value = true;
    document.addEventListener("visibilitychange", onVisibilityChange);
    stamp();
  }

  onUnmounted(off);
  return { enabled, toggle, stamp };
}

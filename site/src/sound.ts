import { inject, onUnmounted, provide, ref, type InjectionKey } from "vue";

type Voice = "stamp" | "tick" | "paper" | "wave" | "thread";
const sound: InjectionKey<(voice: Voice, step?: number) => void> = Symbol();
export const useVoice = () => inject(sound)!;

export function useSound() {
  const enabled = ref(false);
  let context: AudioContext | undefined;

  function silence() {
    void context?.close();
    context = undefined;
  }

  function play(voice: Voice, step = 0) {
    if (!enabled.value || document.hidden || !window.AudioContext) return;
    const audio = context ??= new AudioContext();
    const now = audio.currentTime;
    function ring(start: number, end: number, length: number, level: number) {
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.type = "triangle";
      oscillator.frequency.setValueAtTime(start, now);
      oscillator.frequency.exponentialRampToValueAtTime(end, now + length * .3);
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(level, now + .002);
      gain.gain.exponentialRampToValueAtTime(.0001, now + length);
      oscillator.connect(gain).connect(audio.destination);
      oscillator.start(now);
      oscillator.stop(now + length);
    }
    if (voice === "thread") {
      const hz = 220 * 2 ** (step / 3);
      ring(hz * 1.03, hz, .48, .1);
      ring(hz * 2, hz * 2, .13, .045);
    } else if (voice === "tick") ring(1700 + step * 8, 800, .038, .055);
    else if (voice === "wave") ring(640 + step * 28, 180, .07, .065);
    else {
      const paper = voice === "paper";
      const buffer = audio.createBuffer(1, Math.floor(audio.sampleRate * (paper ? .17 : .045)), audio.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++) {
        const t = i / samples.length;
        samples[i] = (Math.random() - .5) * (paper ? Math.sin(Math.PI * t) * (.04 + .03 * Math.sin(t * 39)) : .26 * (1 - t) ** 3);
      }
      const source = audio.createBufferSource();
      source.buffer = buffer;
      source.connect(audio.destination);
      source.start();
      if (!paper) ring(260, 61, .19, .24);
    }
  }

  provide(sound, play);
  function onVisibilityChange() {
    if (document.hidden) silence();
  }
  function off() {
    enabled.value = false;
    document.removeEventListener("visibilitychange", onVisibilityChange);
    silence();
  }
  const stamp = () => play("stamp");
  function toggle() {
    if (enabled.value) return off();
    enabled.value = true;
    document.addEventListener("visibilitychange", onVisibilityChange);
    stamp();
  }
  onUnmounted(off);
  return { enabled, toggle, stamp };
}

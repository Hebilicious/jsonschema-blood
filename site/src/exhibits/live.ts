import { computed, shallowRef, watch, type Ref } from "vue";
import type { Input, Report } from "../playground.ts";
import { loadValidator } from "../validator.ts";

export function useReport(input: Ref<Input>, initial: Report) {
  const report = shallowRef<Report | "checking" | "unavailable">(initial);
  watch(input, async (asked, _, cleanup) => {
    let current = true;
    cleanup(() => { current = false; });
    report.value = "checking";
    try {
      const validator = await loadValidator();
      if (current) report.value = validator.validate(asked);
    } catch {
      if (current) report.value = "unavailable";
    }
  });
  return computed(() => {
    const r = report.value;
    if (typeof r === "string") return { label: r };
    if (!("result" in r)) return { label: "unavailable" };
    return { label: r.result.valid ? "accepted" : "refused", error: r.result.errors?.[0] };
  });
}

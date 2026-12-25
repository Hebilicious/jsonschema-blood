import { computed, shallowRef, watch, type Ref } from "vue";
import type { Input, Report } from "../playground.ts";
import { loadValidator } from "../validator.ts";

export function useReport(input: Ref<Input>, initial: Report) {
  const report = shallowRef<Report | "Loading the validator" | "Could not run the validator">(initial);
  watch(input, async (asked, _, cleanup) => {
    let current = true;
    cleanup(() => { current = false; });
    report.value = "Loading the validator";
    try {
      const validator = await loadValidator();
      if (current) report.value = validator.validate(asked);
    } catch {
      if (current) report.value = "Could not run the validator";
    }
  });
  return computed(() => {
    const r = report.value;
    if (typeof r === "string") return { label: r };
    if (!("result" in r)) return { label: "Could not run the validator" };
    return { label: r.result.valid ? "Valid" : "Invalid", error: r.result.errors?.[0] };
  });
}

import wasmUrl from "../playground/playground.wasm?url";
import { createValidator, type Validator } from "./playground.ts";

let loading: Promise<Validator> | undefined;

/** The validator of the page. The first call downloads it; a failed download is tried again by the next call. */
export const loadValidator = (): Promise<Validator> =>
  (loading ??= WebAssembly.compileStreaming(fetch(wasmUrl)).then(createValidator, (error: unknown) => {
    loading = undefined;
    throw error;
  }));

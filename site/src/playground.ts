export interface Input {
  readonly schema: string;
  readonly value: string;
  readonly formats: boolean;
  /** A JSON object of the schemas that `$ref` can reach, by URI. */
  readonly documents?: string;
}

export interface BasicError {
  readonly instanceLocation: string;
  readonly keywordLocation: string;
  readonly absoluteKeywordLocation?: string;
  readonly error: string;
}

export type Report =
  | { readonly result: { readonly valid: boolean; readonly errors?: readonly BasicError[] } }
  | { readonly schemaError: { readonly path: string; readonly message: string } }
  | { readonly syntax: { readonly input: "schema" | "value" | "documents"; readonly at: number; readonly expected: string } };

interface Exports {
  readonly memory: WebAssembly.Memory;
  readonly blood_alloc: (size: number, align: number) => number;
  readonly blood_free: (pointer: number, size: number) => void;
  readonly playground_validate: (schema: number, schemaLength: number, value: number, valueLength: number, documents: number, documentsLength: number, formats: number, each: number, out: number, outLength: number) => number;
}

export interface Validator {
  readonly validate: (input: Input) => Report;
  /** `value` is a JSON list. Gives one verdict for each item, or none when the schema does not compile. */
  readonly validateEach: (input: Input) => readonly boolean[];
}

export const createValidator = (module: WebAssembly.Module): Validator => {
  let exports: Exports | undefined;

  const run = <Result>(wasm: Exports, input: Input, each: boolean, room: number): Result => {
    const allocate = (bytes: Uint8Array | number): [number, number] => {
      const size = typeof bytes === "number" ? bytes : bytes.length;
      const pointer = wasm.blood_alloc(Math.max(size, 1), 16) >>> 0;
      if (pointer === 0) throw new Error("The validator is out of memory.");
      if (typeof bytes !== "number") new Uint8Array(wasm.memory.buffer, pointer, size).set(bytes);
      return [pointer, size];
    };
    const encoder = new TextEncoder();
    const schema = allocate(encoder.encode(input.schema));
    const value = allocate(encoder.encode(input.value));
    const documents = allocate(encoder.encode(input.documents ?? "{}"));
    const out = allocate(room);
    const length = wasm.playground_validate(...schema, ...value, ...documents, input.formats ? 1 : 0, each ? 1 : 0, ...out) >>> 0;
    const text = new TextDecoder().decode(new Uint8Array(wasm.memory.buffer, out[0], Math.min(length, room)));
    for (const [pointer, size] of [schema, value, documents, out]) wasm.blood_free(pointer, Math.max(size, 1));
    return length > room ? run(wasm, input, each, length) : (JSON.parse(text) as Result);
  };

  const call = <Result>(input: Input, each: boolean): Result => {
    exports ??= new WebAssembly.Instance(module).exports as unknown as Exports;
    try {
      return run(exports, input, each, 65536);
    } catch (error) {
      // A trap leaves the memory of the instance in an unknown state.
      exports = undefined;
      throw error;
    }
  };

  return {
    validate: (input) => call<Report>(input, false),
    validateEach: (input) => call<{ readonly verdicts?: readonly boolean[] }>(input, true).verdicts ?? [],
  };
};

export const lineAndColumn = (text: string, byte: number): string => {
  const lines = new TextDecoder().decode(new TextEncoder().encode(text).slice(0, byte)).split("\n");
  return `line ${lines.length}, column ${(lines.at(-1) ?? "").length + 1}`;
};

export const toHash = ({ schema, value, formats }: Input): string => `#${new URLSearchParams({ schema, value, formats: String(formats) })}`;

export const fromHash = (hash: string): Input | undefined => {
  const params = new URLSearchParams(hash.slice(1));
  const schema = params.get("schema");
  const value = params.get("value");
  return schema === null || value === null ? undefined : { schema, value, formats: params.get("formats") === "true" };
};

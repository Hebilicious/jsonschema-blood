export interface Input {
  readonly schema: string;
  readonly value: string;
  readonly formats: boolean;
}

export type Report =
  | { readonly result: { readonly valid: boolean; readonly errors?: readonly { readonly instanceLocation: string; readonly keywordLocation: string; readonly error: string }[] } }
  | { readonly schemaError: { readonly path: string; readonly message: string } }
  | { readonly syntax: { readonly input: "schema" | "value"; readonly at: number; readonly expected: string } };

interface Exports {
  readonly memory: WebAssembly.Memory;
  readonly blood_alloc: (size: number, align: number) => number;
  readonly blood_free: (pointer: number, size: number) => void;
  readonly playground_validate: (schema: number, schemaLength: number, value: number, valueLength: number, formats: number, out: number, outLength: number) => number;
}

export type Validate = (input: Input) => Report;

export const createValidator = (module: WebAssembly.Module): Validate => {
  let exports: Exports | undefined;

  const run = (wasm: Exports, input: Input, room: number): Report => {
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
    const out = allocate(room);
    const length = wasm.playground_validate(...schema, ...value, input.formats ? 1 : 0, ...out) >>> 0;
    const text = new TextDecoder().decode(new Uint8Array(wasm.memory.buffer, out[0], Math.min(length, room)));
    for (const [pointer, size] of [schema, value, out]) wasm.blood_free(pointer, Math.max(size, 1));
    return length > room ? run(wasm, input, length) : (JSON.parse(text) as Report);
  };

  return (input) => {
    exports ??= new WebAssembly.Instance(module).exports as unknown as Exports;
    try {
      return run(exports, input, 65536);
    } catch (error) {
      // A trap leaves the memory of the instance in an unknown state.
      exports = undefined;
      throw error;
    }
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

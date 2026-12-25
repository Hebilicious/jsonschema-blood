import { readFile } from "node:fs/promises";
import { defineLoader } from "vaporpress/data";
import { highlight } from "./highlight.ts";
import { version } from "./version.ts";
import { createValidator, type Input } from "./playground.ts";
import type { Suite } from "./suite.ts";
import { address, customer, measurement, order } from "./exhibits/inputs.ts";

const install = `Dep { name: "jsonschema", source: .Git {
    url: "https://github.com/Hebilicious/jsonschema-blood.git",
    tag: "v${version}",
} }`;
const commands = "blood pkg lock && blood pkg fetch";
const registry = `let reg = jsonschema.Registry.new()
reg.add("${customer}", customer)
reg.add("${address}", address)
let compiled = jsonschema.Schema.compile_with(order, jsonschema.CompileOptions { registry: .Some(reg) })?`;
const snippet = (compile: string) => highlight(`let compiled = jsonschema.Schema.${compile}?
let result = compiled.validate(value)`, "blood");

export default defineLoader({
  watch: ["./highlight.ts", "./exhibits/inputs.ts", "../../package.blood", "../playground/playground.wasm", "../playground/suite.json"],
  load: async () => {
    const wasm = await readFile(new URL("../playground/playground.wasm", import.meta.url));
    const { validate, validateEach } = createValidator(await WebAssembly.compile(wasm));
    const suite: Suite = JSON.parse(await readFile(new URL("../playground/suite.json", import.meta.url), "utf8"));
    const sheets = [false, true].map(formats => {
      const groups = suite.groups.filter(g => g.formats === formats);
      const files = new Map<string, number>();
      for (const group of groups) {
        files.set(group.file, (files.get(group.file) ?? 0) + group.tests.length);
        const results = validateEach({
          schema: group.schema, value: `[${group.values.join()}]`, formats,
          documents: group.schema.includes("localhost:1234") ? suite.documents : undefined,
        });
        if (group.tests.some((test, i) => test.valid !== results[i])) throw Error(group.file + ": " + group.name);
      }
      const group = groups[0]!;
      const input: Input = { schema: group.schema, value: group.values[0]!, formats };
      return {
        files: [...files.values()],
        total: [...files.values()].reduce((a, b) => a + b, 0),
        first: { file: group.file, group: group.name, test: group.tests[0]!, input, report: validate(input) },
      };
    });
    return {
      install: [highlight(install, "blood"), highlight(commands, "sh")],
      version,
      simple: snippet("compile(schema)"),
      strict: snippet("compile_with(schema, jsonschema.CompileOptions { format_assertion: true })"),
      registry: highlight(registry, "blood"),
      sheets,
      price: validate(measurement(false, 20)),
      order: validate(order(2)),
    };
  },
});

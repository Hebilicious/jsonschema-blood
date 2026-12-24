import { readFile } from "node:fs/promises";
import { defineLoader } from "vaporpress/data";
import { highlight } from "./highlight.ts";
import { version } from "./version.ts";
import { createValidator, type Input } from "./playground.ts";
import type { Suite } from "./suite.ts";
import { address, addressSchema, buyerSchema, calendar, customer, formatInput, measurement, order } from "./exhibits/inputs.ts";

const install = `Dep { name: "jsonschema", source: .Git { url: "https://github.com/Hebilicious/jsonschema-blood.git", tag: "v${version}" } }`;
const commands = "blood pkg lock && blood pkg fetch";

const registry = `let reg = jsonschema.Registry.new()
reg.add("${customer}",
    std.json.Value.parse(r##"${JSON.stringify(buyerSchema)}"##)?)
reg.add("${address}",
    std.json.Value.parse(r##"${JSON.stringify(addressSchema)}"##)?)
`;
const remotes = `let reg = jsonschema.Registry.new()
if std.json.Value.parse(r##"DOCUMENTS"##)? is .Object { keys, values } {
    for i in 0..keys.len() {
        reg.add(keys.get(i), values.get(i))
    }
}
`;
const snippet = (option = "", method = "is_valid", setup = "") => highlight(
  `let value = std.json.Value.parse(r##"VALUE"##)?
let raw = std.json.Value.parse(r##"SCHEMA"##)?
${setup}let schema = jsonschema.Schema.${option ? `compile_with(raw, jsonschema.CompileOptions {
    ${option},
})?` : "compile(raw)?"}
let result = schema.${method}(value)`, "blood");

export default defineLoader({
  watch: ["./highlight.ts", "./exhibits/inputs.ts", "../../package.blood", "../playground/playground.wasm", "../playground/suite.json"],
  load: async () => {
    const wasm = await readFile(new URL("../playground/playground.wasm", import.meta.url));
    const { validate, validateEach } = createValidator(await WebAssembly.compile(wasm));
    const suite: Suite = JSON.parse(await readFile(new URL("../playground/suite.json", import.meta.url), "utf8"));
    const sheets = [false, true].map(formats => {
      const groups = suite.groups.filter(g => g.formats === formats);
      const files = new Map<string, number>();
      let passed = 0;
      for (const group of groups) {
        files.set(group.file, (files.get(group.file) ?? 0) + group.tests.length);
        const results = validateEach({
          schema: group.schema, value: `[${group.values.join()}]`, formats,
          documents: group.schema.includes("localhost:1234") ? suite.documents : undefined,
        });
        passed += group.tests.filter((test, i) => test.valid === results[i]).length;
      }
      const group = groups[0]!;
      const input: Input = { schema: group.schema, value: group.values[0]!, formats };
      return {
        files: [...files.values()], passed,
        total: [...files.values()].reduce((a, b) => a + b, 0),
        first: { file: group.file, group: group.name, test: group.tests[0]!, input, report: validate(input) },
      };
    });
    return {
      install: [highlight(install, "blood"), highlight(commands, "sh")],
      simple: snippet(), strict: snippet("format_assertion: true"),
      validate: snippet("", "validate"), assertFormats: snippet("format_assertion: true", "validate"),
      registry: snippet("registry: .Some(reg)", "validate", registry),
      remote: snippet("registry: .Some(reg)", "validate", remotes),
      remoteStrict: snippet("registry: .Some(reg), format_assertion: true", "validate", remotes),
      sheets, formats: [...new Set(suite.groups.filter(g => g.formats).map(g => g.file))],
      price: validate(measurement(false, 20)),
      date: validate(formatInput("date", calendar(2024, 4))),
      order: validate(order(2)),
    };
  },
});

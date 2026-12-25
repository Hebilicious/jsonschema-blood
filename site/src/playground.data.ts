import { readFile } from "node:fs/promises";
import { defineLoader } from "vaporpress/data";
import { createValidator, type Input } from "./playground.ts";
import { slip } from "./exhibits/inputs.ts";

const examples: readonly (Input & { readonly name: string })[] = [
  {
    name: "Order",
    schema: `{
  "type": "object",
  "required": ["sku", "price"],
  "properties": {
    "sku": { "type": "string",
      "pattern": "${slip.properties.sku.pattern}" },
    "price": { "type": "number",
      "multipleOf": 0.01 },
    "ship_date": { "type": "string",
      "format": "date" }
  }
}`,
    value: `{
  "sku": "abc-7",
  "price": 19.999,
  "ship_date": "2023-02-29"
}`,
    formats: false,
  },
  {
    name: "Tree",
    schema: `{ "$ref": "#/$defs/node",
  "$defs": { "node": {
    "type": "object", "required": ["name"],
    "properties": {
      "name": { "type": "string" },
      "children": { "type": "array",
        "items": { "$ref": "#/$defs/node" } }
    },
    "unevaluatedProperties": false
  } } }`,
    value: `{
  "name": "root",
  "children": [
    { "name": "left" },
    { "name": "right",
      "children": [{ "nmae": "leaf" }] }
  ] }`,
    formats: false,
  },
  { name: "Bad schema", schema: '{ "type": "strnig" }', value: '"hello"', formats: false },
];

export default defineLoader({
  watch: ["./exhibits/inputs.ts", "./playground.ts", "../playground/playground.wasm"],
  load: async () => {
    const wasm = await readFile(new URL("../playground/playground.wasm", import.meta.url));
    const { validate } = createValidator(await WebAssembly.compile(wasm));
    return examples.map((example) => ({ ...example, report: validate(example) }));
  },
});

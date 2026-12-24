import { readFile } from "node:fs/promises";
import { defineLoader } from "vaporpress/data";
import { createValidator, type Input } from "./playground.ts";

const examples: readonly (Input & { readonly name: string })[] = [
  {
    name: "Order",
    schema: `{
  "type": "object",
  "required": ["sku", "price"],
  "properties": {
    "sku": { "type": "string", "pattern": "^[A-Z]{3}-[0-9]+$" },
    "price": { "type": "number", "multipleOf": 0.01 }
  }
}`,
    value: `{
  "sku": "abc-7",
  "price": 19.999
}`,
    formats: false,
  },
  {
    name: "Tree",
    schema: `{
  "$ref": "#/$defs/node",
  "$defs": {
    "node": {
      "type": "object",
      "required": ["name"],
      "properties": {
        "name": { "type": "string" },
        "children": { "type": "array", "items": { "$ref": "#/$defs/node" } }
      },
      "unevaluatedProperties": false
    }
  }
}`,
    value: `{
  "name": "root",
  "children": [
    { "name": "left" },
    { "name": "right", "children": [{ "nmae": "leaf" }] }
  ]
}`,
    formats: false,
  },
  {
    name: "Formats",
    schema: `{
  "properties": {
    "id": { "format": "uuid" },
    "email": { "format": "email" },
    "born": { "format": "date" }
  }
}`,
    value: `{
  "id": "f81d4fae-7dec-11d0-a765-00a0c91e6bf6",
  "email": "ada.example.com",
  "born": "2023-02-29"
}`,
    formats: true,
  },
  {
    name: "Big numbers",
    schema: `{
  "items": { "maximum": 9007199254740992 }
}`,
    value: `[9007199254740992, 9007199254740993]`,
    formats: false,
  },
];

export default defineLoader({
  watch: ["./playground.ts", "../playground/playground.wasm"],
  load: async () => {
    const wasm = await readFile(new URL("../playground/playground.wasm", import.meta.url));
    const { validate } = createValidator(await WebAssembly.compile(wasm));
    return examples.map((example) => ({ ...example, report: validate(example) }));
  },
});

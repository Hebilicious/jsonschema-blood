import { defineLoader } from "vaporpress/data";
import { highlight } from "./highlight.ts";
import { version } from "./version.ts";

const install = `Dep { name: "jsonschema", source: .Git {
    url: "https://github.com/Hebilicious/jsonschema-blood.git",
    tag: "v${version}",
} }`;

const example = `let raw = std.json.Value.parse(r##"{
    "type": "object",
    "required": ["sku", "price"],
    "properties": {
        "sku": { "type": "string", "pattern": "^[A-Z]{3}-[0-9]+$" },
        "price": { "type": "number", "multipleOf": 0.01 }
    }
}"##)?
let schema = jsonschema.Schema.compile(raw)?

let order = std.json.Value.parse(r##"{ "sku": "abc-7", "price": 19.999 }"##)?
let result = schema.validate(order)

for e in result.errors {
    std.sys.Stdio.eprintln(e.format())
}`;

const output = `/price (multipleOf): number is not a multiple of divisor
/sku (pattern): string does not match pattern ^[A-Z]{3}-[0-9]+$`;

export default defineLoader({
  watch: ["./highlight.ts", "../../package.blood"],
  load: () => ({
    install: { code: install, html: highlight(install, "blood") },
    example: { code: example, html: highlight(example, "blood") },
    output: { code: output, html: highlight(output, "text") },
  }),
});

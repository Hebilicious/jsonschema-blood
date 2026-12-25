---
title: Registry and $ref
description: Resolve $ref across several schema documents with a Registry.
---

# Registry and $ref

References inside one document need no setup. `$ref`, `$anchor`, `$dynamicRef`, `$dynamicAnchor`, and nested `$id` all work with `Schema.compile`.

## Reference another document

`jsonschema` never reads the network or the disk. To reach another document, add it to a `Registry` under its URI and pass the registry to `compile_with`:

```blood
let schema = std.json.Value.parse(r##"{
    "properties": {
        "address": { "$ref": "https://example.org/address" }
    }
}"##)?
let address = std.json.Value.parse(r##"{
    "properties": {
        "zip": { "type": "string", "pattern": "^[0-9]{5}$" }
    }
}"##)?

let reg = jsonschema.Registry.new()
reg.add("https://example.org/address", address)
let compiled = jsonschema.Schema.compile_with(schema, jsonschema.CompileOptions { registry: .Some(reg) })?

let order = std.json.Value.parse(r##"{ "address": { "zip": "10A01" } }"##)?
std.sys.Stdio.eprintln("${compiled.validate(order).to_basic_json()}")
```

The output, indented here, names the rule twice: `keywordLocation` follows the path through `$ref`, and `absoluteKeywordLocation` points into the document that defines it.

```json
{
  "valid": false,
  "errors": [
    {
      "instanceLocation": "/address/zip",
      "keywordLocation": "/properties/address/$ref/properties/zip/pattern",
      "absoluteKeywordLocation": "https://example.org/address#/properties/zip/pattern",
      "error": "string does not match pattern ^[0-9]{5}$"
    }
  ]
}
```

## How URIs resolve

- A registered document can be reached by the URI you gave to `add`, and by the `$id` it or its subschemas declare.
- A relative `$ref` resolves against the nearest `$id` above it.
- The Draft 2020-12 meta-schemas are built in, so `"$ref": "https://json-schema.org/draft/2020-12/schema"` works with no registry. Use it to check that a document is itself a valid schema.
- When a reference has no target, compilation fails with a `SchemaError` that names it, such as `/$ref: unresolved reference: https://example.org/missing.json`.

## Circular references

A schema may refer to itself to describe a tree or a list, and validation follows the data down. A reference that loops without moving to another value, such as `{ "$ref": "#" }`, fails validation with `cyclic schema reference detected`.

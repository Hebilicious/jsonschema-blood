---
title: Validation and output
description: Compile schemas, handle schema errors, read validation errors, and produce Basic output.
---

# Validation and output

## Compile a schema

`Schema.compile` takes the parsed schema and fails with `SchemaError` when the schema is malformed. The error has a `path`, a JSON Pointer to the keyword at fault, and a `message`.

```blood
let typo = std.json.Value.parse(r##"{ "type": "strnig" }"##)?

try {
    let _ = jsonschema.Schema.compile(typo)?
} catch {
    e => std.sys.Stdio.eprintln(e.format()),
}
```

```text
/type: unknown JSON Schema type: strnig
```

An invalid regular expression in `pattern`, a `$ref` that leads nowhere, and a negative `minLength` are caught here too, before you check any value. Unknown keywords are allowed, as the specification requires, so a misspelled keyword such as `"minLenght"` compiles and does nothing.

`Schema.compile_with` takes a second argument, `CompileOptions`:

| Field | Default | Effect |
| --- | --- | --- |
| `registry` | `.None` | Other schema documents that `$ref` can reach. See [Registry and $ref](/docs/registry/) |
| `format_assertion` | `false` | Checks strings against `format`. See [Formats](/docs/formats/) |

## Validate a value

```blood
let schema = std.json.Value.parse(r##"{
    "type": "object",
    "required": ["sku", "price"],
    "properties": {
        "sku": { "type": "string", "pattern": "^[A-Z]{3}-[0-9]+$" },
        "price": { "type": "number", "multipleOf": 0.01 }
    }
}"##)?
let compiled = jsonschema.Schema.compile(schema)?

let order = std.json.Value.parse(r##"{ "sku": "abc-7", "price": 19.999 }"##)?
let result = compiled.validate(order)
assert !result.valid
```

`validate` returns a `ValidationResult` with `valid` and `errors`. Each `ValidationError` has these fields:

| Field | Content |
| --- | --- |
| `instance_path` | JSON Pointer to the value that failed. Empty when it is the whole value |
| `schema_path` | JSON Pointer to the keyword, following each `$ref` on the way |
| `absolute_keyword_location` | URI of the keyword, `.Some` only when a reference led to it |
| `keyword` | The keyword, such as `minimum` |
| `message` | What went wrong, for a person to read. In code, match on `keyword` |

Both error types have a `format` function and implement `std.Show`.

## Basic output

`to_basic_json` turns a result into the Basic output format of the specification, as a `std.json.Value`:

```blood
std.sys.Stdio.eprintln("${result.to_basic_json()}")
```

```json
{
  "valid": false,
  "errors": [
    {
      "instanceLocation": "/price",
      "keywordLocation": "/properties/price/multipleOf",
      "error": "number is not a multiple of divisor"
    },
    {
      "instanceLocation": "/sku",
      "keywordLocation": "/properties/sku/pattern",
      "error": "string does not match pattern ^[A-Z]{3}-[0-9]+$"
    }
  ]
}
```

The program prints it on one line. An error found through a reference also has `absoluteKeywordLocation`. A valid result is `{"valid":true}`.

## Functions

| Function | Returns |
| --- | --- |
| `Schema.compile(schema)` | `Schema`, or fails with `SchemaError` |
| `Schema.compile_with(schema, opts)` | `Schema`, or fails with `SchemaError` |
| `Schema.validate(s, instance)` | `ValidationResult` |
| `Schema.is_valid(s, instance)` | `bool` |
| `ValidationResult.to_basic_json(r)` | `std.json.Value` |
| `Registry.new()` | `Registry` |
| `Registry.add(mut r, uri, schema)` | nothing |
| `json_equal(a, b)` | `bool`: equality as JSON Schema defines it, so `1` equals `1.0` and the order of object keys does not matter |
| `is_json_integer(v)` | `bool`: true for `2`, `2.0` and `1e2`, false for `2.5` |

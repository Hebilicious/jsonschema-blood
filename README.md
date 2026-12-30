[![BloodPkg](https://bloodpkg.org/badge/hebilicious/jsonschema-blood.svg)](https://bloodpkg.org/pkg/hebilicious/jsonschema-blood/)

<p align="center">
  <img src=".github/assets/header.svg" alt="jsonschema: JSON Schema Draft 2020-12 for Blood" width="100%">
</p>

<h1 align="center">jsonschema-blood</h1>

<p align="center">
  <a href="https://github.com/Hebilicious/jsonschema-blood/actions/workflows/ci.yml"><img src="https://github.com/Hebilicious/jsonschema-blood/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI status"></a>
  <a href="https://github.com/Hebilicious/jsonschema-blood/releases/latest"><img src="https://img.shields.io/github/v/release/Hebilicious/jsonschema-blood?label=release&labelColor=090909&color=dc1f3a" alt="Latest release"></a>
  <a href="https://blood-lang.org"><img src="https://img.shields.io/badge/dynamic/toml?url=https%3A%2F%2Fraw.githubusercontent.com%2FHebilicious%2Fjsonschema-blood%2Fmain%2F.prototools&query=%24.blood&label=Blood&labelColor=090909&color=dc1f3a" alt="Blood version"></a>
  <a href="https://jsonschema-blood.hebilicious.workers.dev/docs/compliance/"><img src="https://img.shields.io/badge/Draft_2020--12-1%2C300%2F1%2C300-dc1f3a?labelColor=090909" alt="Required Draft 2020-12 tests: 1,300 of 1,300 pass"></a>
  <a href="https://jsonschema-blood.hebilicious.workers.dev/docs/formats/"><img src="https://img.shields.io/badge/formats-910%2F910-dc1f3a?labelColor=090909" alt="Format tests: 910 of 910 pass"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/Hebilicious/jsonschema-blood?labelColor=090909&color=dc1f3a" alt="MIT license"></a>
  <a href="https://jsonschema-blood.hebilicious.workers.dev"><img src="https://img.shields.io/badge/docs-live-dc1f3a?labelColor=090909" alt="Documentation"></a>
</p>

Check JSON against a schema in Blood, and find out which value is wrong and which rule it broke. JSON Schema Draft 2020-12, with `regex` as the only dependency.

[Documentation and live playground](https://jsonschema-blood.hebilicious.workers.dev)

## Install

Add `jsonschema` to `package.blood`:

```blood
Package {
    name: "my_app"
    deps: [
        Dep { name: "jsonschema", source: .Git { url: "https://github.com/Hebilicious/jsonschema-blood.git", tag: "v0.2.0" } }
    ]
}
```

Then lock and fetch dependencies:

```sh
blood pkg lock && blood pkg fetch
```

## Quick example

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

for e in result.errors {
    std.sys.Stdio.eprintln(e.format())
}
```

```text
/price (multipleOf): number is not a multiple of divisor
/sku (pattern): string does not match pattern ^[A-Z]{3}-[0-9]+$
```

## Other documents and `format`

`$ref` never reads the network. Put the documents it can reach in a `Registry`. `format` is checked when you set `format_assertion: true` or compile with a registered custom metaschema declaring the `format-assertion` vocabulary (which also rejects unknown formats at compile time per Draft 2020-12 §7.2.3).

```blood
let customer = std.json.Value.parse(r##"{ "properties": { "email": { "format": "email" } } }"##)?
let schema = std.json.Value.parse(r##"{ "properties": { "customer": { "$ref": "https://example.org/customer" } } }"##)?

let reg = jsonschema.Registry.new()
reg.add("https://example.org/customer", customer)
let compiled = jsonschema.Schema.compile_with(schema, jsonschema.CompileOptions {
    registry: .Some(reg),
    format_assertion: true,
})?

assert !compiled.is_valid(std.json.Value.parse(r##"{ "customer": { "email": "not-an-email" } }"##)?)
```

## Public API

- `Schema.compile(schema: std.json.Value) -> Schema fails { SchemaError }`
- `Schema.compile_with(schema: std.json.Value, opts: CompileOptions) -> Schema fails { SchemaError }`
- `Schema.validate(s: Schema, instance: std.json.Value) -> ValidationResult`
- `Schema.is_valid(s: Schema, instance: std.json.Value) -> bool`
- `Registry.new() -> Registry`
- `Registry.add(mut r: Registry, uri: str, schema: std.json.Value)`
- `CompileOptions { pub registry: Option<Registry> = .None, pub format_assertion: bool = false }`
- `ValidationResult { pub valid: bool, pub errors: Vec<ValidationError> }`
- `ValidationResult.to_basic_json(r: ValidationResult) -> std.json.Value`
- `ValidationError { pub instance_path: str, pub schema_path: str, pub absolute_keyword_location: Option<str> = .None, pub keyword: str, pub message: str }` (`ValidationError.format`, `impl std.Show`)
- `SchemaError { pub path: str, pub message: str }` (`SchemaError.format`, `impl std.Show`)
- `json_equal(a: std.json.Value, b: std.json.Value) -> bool`
- `is_json_integer(v: std.json.Value) -> bool`

## Draft 2020-12 compliance

Tested against the vendored official [JSON Schema Test Suite](https://github.com/json-schema-org/JSON-Schema-Test-Suite) (`tests/draft2020-12`, commit `245a45a`):

- Required tests: 1,300 of 1,300 pass, from all 46 files.
- Optional `format` tests, with `format_assertion: true`: 910 of 910 pass, from all 21 files (all 19 Draft 2020-12 formats, unknown formats, and ECMA-262 regex).
- Optional Draft 2020-12 tests: 127 of 127 pass, across all 11 Draft 2020-12 optional files (`bignum`, `float-overflow`, `ecmascript-regex`, `format-assertion`, `non-bmp-regex`, anchors, and IDs).

See [compliance and limits](https://jsonschema-blood.hebilicious.workers.dev/docs/compliance/).

## Development

```sh
moon run verify
```

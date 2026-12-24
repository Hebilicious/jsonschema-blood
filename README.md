<p align="center">
  <img src=".github/assets/header.svg" alt="jsonschema: JSON Schema Draft 2020-12 for Blood" width="100%">
</p>

<h1 align="center">jsonschema-blood</h1>

<p align="center">
  <a href="https://github.com/Hebilicious/jsonschema-blood/actions/workflows/ci.yml"><img src="https://github.com/Hebilicious/jsonschema-blood/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI status"></a>
  <a href="https://github.com/Hebilicious/jsonschema-blood/releases/latest"><img src="https://img.shields.io/github/v/release/Hebilicious/jsonschema-blood?label=release&labelColor=090909&color=dc1f3a" alt="Latest release"></a>
  <a href="https://blood-lang.org"><img src="https://img.shields.io/badge/dynamic/toml?url=https%3A%2F%2Fraw.githubusercontent.com%2FHebilicious%2Fjsonschema-blood%2Fmain%2F.prototools&query=%24.blood&label=Blood&labelColor=090909&color=dc1f3a" alt="Blood version"></a>
  <a href="https://jsonschema-blood.hebilicious.workers.dev/docs/compliance/"><img src="https://img.shields.io/badge/Draft_2020--12-1%2C300%2F1%2C300-dc1f3a?labelColor=090909" alt="Required Draft 2020-12 tests: 1,300 of 1,300 pass"></a>
  <a href="https://jsonschema-blood.hebilicious.workers.dev/docs/formats/"><img src="https://img.shields.io/badge/formats-661%2F661-dc1f3a?labelColor=090909" alt="Format tests: 661 of 661 pass"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/Hebilicious/jsonschema-blood?labelColor=090909&color=dc1f3a" alt="MIT license"></a>
  <a href="https://jsonschema-blood.hebilicious.workers.dev"><img src="https://img.shields.io/badge/docs-live-dc1f3a?labelColor=090909" alt="Documentation"></a>
</p>

A JSON Schema Draft 2020-12 validator written in Blood. The package is called `jsonschema`, and its only dependency is `regex`. The documentation is at [jsonschema-blood.hebilicious.workers.dev](https://jsonschema-blood.hebilicious.workers.dev).

## Install

Add `jsonschema` to `package.blood`:

```blood
Package {
    name: "my_app"
    deps: [
        Dep { name: "jsonschema", source: .Git { url: "https://github.com/Hebilicious/jsonschema-blood.git", tag: "v0.1.1" } }
    ]
}
```

Then lock and fetch dependencies:

```sh
blood pkg lock && blood pkg fetch
```

## Quick example

```blood
let raw = std.json.Value.parse(r##"{
    "type": "object",
    "required": ["id", "tags"],
    "properties": {
        "id": { "type": "integer", "minimum": 1 },
        "tags": { "type": "array", "items": { "type": "string" }, "uniqueItems": true }
    },
    "additionalProperties": false
}"##)?

let schema = jsonschema.Schema.compile(raw)?
let instance = std.json.Value.parse(r##"{"id": 42, "tags": ["blood", "json"]}"##)?

assert schema.is_valid(instance)

let result = schema.validate(instance)
let basic_json = result.to_basic_json()
```

## Multi-document `Registry` and `format` assertions

By default, `format` is annotation-only per JSON Schema Draft 2020-12. Pass `CompileOptions` to register external `$id` documents and enable `format` assertions:

```blood
let reg = jsonschema.Registry.new()
reg.add(
    "https://example.com/common.json",
    std.json.Value.parse(r##"{
        "$defs": {
            "email": { "type": "string", "format": "email" }
        }
    }"##)?,
)

let raw = std.json.Value.parse(r##"{
    "type": "object",
    "required": ["contact"],
    "properties": {
        "contact": { "$ref": "https://example.com/common.json#/$defs/email" }
    }
}"##)?

let schema = jsonschema.Schema.compile_with(raw, jsonschema.CompileOptions {
    registry: .Some(reg),
    format_assertion: true,
})?

let res = schema.validate(std.json.Value.parse(r##"{"contact": "not-an-email"}"##)?)
assert !res.valid
// res.to_basic_json() emits Draft 2020-12 Basic output:
// {"valid":false,"errors":[{"instanceLocation":"/contact","keywordLocation":"/properties/contact/$ref/format","absoluteKeywordLocation":"https://example.com/common.json#/$defs/email/format","error":"string does not match format email"}]}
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

- **Required Draft 2020-12 suite:** **1,300 / 1,300 passed (100%)** across all 46 files (385 groups, 0 skipped), including remote `$ref` resolution via `Registry`, built-in Draft 2020-12 meta-schemas, `$vocabulary`, `$dynamicRef`/`$dynamicAnchor`, `unevaluatedProperties`/`unevaluatedItems`, exact arbitrary-precision decimal arithmetic (`multipleOf`, numeric bounds), and Unicode regex property escapes.
- **Optional `format` assertion suite (`format_assertion: true`):** **661 / 661 passed (100%)** across all 14 supported formats (0 skipped):
  `date-time`, `date`, `time`, `duration`, `email`, `hostname` (including RFC 5891/5892 IDNA2008 A-label Punycode validation), `ipv4`, `ipv6`, `uri`, `uri-reference`, `uuid`, `json-pointer`, `relative-json-pointer`, and `regex`. The other five Draft 2020-12 formats (`idn-email`, `idn-hostname`, `iri`, `iri-reference`, `uri-template`) are not implemented and accept every string.

## Development

```sh
moon run verify
```

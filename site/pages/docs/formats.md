---
title: Formats
description: Turn on format assertions and see all 19 Draft 2020-12 formats checked by jsonschema.
---

# Formats

In Draft 2020-12, `format` is an annotation by default: with `{ "format": "email" }`, any string is valid. Set `format_assertion` to check it.

```blood
let schema = std.json.Value.parse(r##"{ "type": "string", "format": "email" }"##)?
let value = std.json.Value.parse(r##""not-an-email""##)?

let relaxed = jsonschema.Schema.compile(schema)?
assert relaxed.is_valid(value)

let strict = jsonschema.Schema.compile_with(schema, jsonschema.CompileOptions { format_assertion: true })?
assert !strict.is_valid(value)
```

`format` applies to strings only. With no `type`, the number `42` is valid against `{ "format": "email" }`, even when assertions are on.

## Checked formats

| Group | Formats |
| --- | --- |
| Dates and times | `date-time`, `date`, `time`, `duration` |
| Email and hosts | `email`, `idn-email`, `hostname`, `idn-hostname`, `ipv4`, `ipv6` |
| Identifiers | `uri`, `uri-reference`, `iri`, `iri-reference`, `uri-template`, `uuid` |
| Pointers and patterns | `json-pointer`, `relative-json-pointer`, `regex` |

In `time` and `date-time`, a leap second is valid only at 23:59:60 UTC. `hostname` and `idn-hostname` check IDNA 2008 rules, canonical Punycode round-tripping, and RFC 5893 Bidi rules; `idn-hostname` applies UTS #46 mapping and Unicode 16.0 NFC normalization. `regex` validates ECMA-262 Unicode-mode pattern syntax.

## Unknown formats

All 19 formats defined by Draft 2020-12 are checked when `format_assertion` is `true` or when a custom metaschema registered in a `Registry` declares the `format-assertion` vocabulary. With the default metaschema (`format-annotation`), unknown format names pass even when `format_assertion` is `true`. When a schema compiles via `Schema.compile_with` against a registered custom metaschema declaring `https://json-schema.org/draft/2020-12/vocab/format-assertion`, compilation fails with a `SchemaError` at `/format` on unknown format names, as Draft 2020-12 §7.2.3 requires.

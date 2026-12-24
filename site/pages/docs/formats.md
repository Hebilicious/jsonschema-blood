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

In `time` and `date-time`, a leap second is valid only at 23:59:60 UTC. `hostname` and `idn-hostname` check IDNA 2008 rules, canonical Punycode round-tripping, and RFC 5893 Bidi rules; `idn-hostname` applies UTS #46 mapping and Unicode 16.0 NFC normalization.

## Unknown formats

All 19 formats defined by Draft 2020-12 are checked when `format_assertion` is `true`. Unknown format names are accepted without error (the Draft 2020-12 `format-assertion` vocabulary specifies rejecting unknown formats, which this package does not currently enforce).

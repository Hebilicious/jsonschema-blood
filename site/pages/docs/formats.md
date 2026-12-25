---
title: Formats
description: Turn on format assertions, and see which of the Draft 2020-12 formats are checked.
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
| Email and hosts | `email`, `hostname`, `ipv4`, `ipv6` |
| Identifiers | `uri`, `uri-reference`, `uuid` |
| Pointers and patterns | `json-pointer`, `relative-json-pointer`, `regex` |

In `time` and `date-time`, a leap second is valid only at 23:59:60 UTC. `hostname` decodes `xn--` labels and checks them against the IDNA 2008 rules.

## Formats that are not checked

Draft 2020-12 defines five more formats that this package does not implement: `idn-email`, `idn-hostname`, `iri`, `iri-reference`, and `uri-template`. With these, and with any format name the package does not know, every string is valid. If you depend on one of them, add a `pattern` or check the value yourself.

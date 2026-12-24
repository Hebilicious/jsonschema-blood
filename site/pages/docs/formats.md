---
title: Formats
description: Turn on format assertions, and see which of the Draft 2020-12 formats are checked.
---

# Formats

In Draft 2020-12, `format` is an annotation by default: `{ "format": "email" }` accepts any string. Set `format_assertion` to make it reject strings that do not match.

```blood
let raw = std.json.Value.parse(r##"{ "type": "string", "format": "email" }"##)?
let value = std.json.Value.parse(r##""not-an-email""##)?

let relaxed = jsonschema.Schema.compile(raw)?
assert relaxed.is_valid(value)

let strict = jsonschema.Schema.compile_with(raw, jsonschema.CompileOptions { format_assertion: true })?
assert !strict.is_valid(value)
```

`format` applies to strings only. With no `type`, `{ "format": "email" }` accepts the number `42` even when assertions are on.

## Checked formats

| Group | Formats |
| --- | --- |
| Dates and times | `date-time`, `date`, `time`, `duration` |
| Email and hosts | `email`, `hostname`, `ipv4`, `ipv6` |
| Identifiers | `uri`, `uri-reference`, `uuid` |
| Pointers and patterns | `json-pointer`, `relative-json-pointer`, `regex` |

`time` and `date-time` accept a leap second only when it falls at 23:59:60 UTC. `hostname` decodes `xn--` labels and checks them against the IDNA 2008 rules.

## Formats that are not checked

Draft 2020-12 defines five more formats that this package does not implement: `idn-email`, `idn-hostname`, `iri`, `iri-reference` and `uri-template`. They accept every string, even with `format_assertion: true`, and so does any format name the package does not know. If you depend on one of them, add a `pattern` or check the value yourself.

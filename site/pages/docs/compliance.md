---
title: Compliance and limits
description: Test suite results for Draft 2020-12, what the results leave out, and the limits of the validator.
---

# Compliance and limits

## Test suite results

The repository vendors the official [JSON Schema Test Suite](https://github.com/json-schema-org/JSON-Schema-Test-Suite) at commit `245a45a`, and `moon run test` runs it.

| Suite | Passed | Files |
| --- | --- | --- |
| Required Draft 2020-12 tests | 1,300 of 1,300 | 46 |
| Optional format tests, with `format_assertion: true` | 910 of 910 | 21 |
| Optional Draft 2020-12 tests | 127 of 127 | 11 |

The build fails if a test fails or if the number of tests changes. Every Draft 2020-12 test file in the pinned suite is vendored and run, including all 19 formats, unknown formats, ECMA-262 regular expressions, `bignum`, `float-overflow`, and custom `format-assertion` vocabularies. Only the two older-draft compatibility files (`cross-draft` and `dependencies-compatibility`) are excluded.

## Numbers

Numbers keep the decimal text they had in the JSON document and are compared in decimal, so no value is rounded to a float.

```blood
let cents = jsonschema.Schema.compile(std.json.Value.parse(r##"{ "multipleOf": 0.01 }"##)?)?
assert cents.is_valid(std.json.Value.parse("19.99")?)

let max = jsonschema.Schema.compile(std.json.Value.parse(r##"{ "maximum": 9007199254740992 }"##)?)?
assert !max.is_valid(std.json.Value.parse("9007199254740993")?)
```

An exponent as large as `1e4000000000000000000` works in `const` and `maximum`.

## Limits

- `std.json.Value.parse` fails on JSON nested deeper than 128 levels, before this package sees it. Values you build in code can go deeper.
- Schemas nested deeper than 256 levels fail to compile with a `SchemaError`.
- Validation stops at 256 levels and reports `maximum validation depth exceeded`. Following a `$ref` counts as a level, so a recursive schema reaches the limit on shallower data.
- `json_equal` returns `false` for values nested deeper than 256 levels, even when they are the same.
- `pattern` runs on the `regex` package, with a PCRE matcher for syntax the main engine refuses, such as lookahead. If a pattern reaches the match limit of the PCRE matcher, the string counts as not matching.
- Every schema is read as Draft 2020-12. A `$schema` that names an older draft does not switch the rules.

## Hostile input

The unit tests feed the compiler and the validator malformed schemas, reference cycles, `NaN` and infinite numbers, and a value nested 300 levels deep. Each one ends in a `SchemaError` or a failed validation, and none of them traps. To report an input that does, [open an issue](https://github.com/Hebilicious/jsonschema-blood/issues).

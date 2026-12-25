---
title: Getting started
description: Add jsonschema to a Blood package, compile a schema and check a value against it.
---

# Getting started

## Install

Add `jsonschema` to the `deps` of your `package.blood`:

```blood
Package {
    name: "my_app"
    deps: [
        Dep { name: "jsonschema", source: .Git { url: "https://github.com/Hebilicious/jsonschema-blood.git", tag: "v%VERSION%" } }
    ]
}
```

Then lock the version and fetch it:

```sh
blood pkg lock && blood pkg fetch
```

This also fetches `regex` from the Blood package set, the only package `jsonschema` depends on. CI builds and tests the package with Blood 0.0.21.

## Check a value

A schema and the values you check are both `std.json.Value`. Compile the schema once, then use it for as many values as you like.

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

let post = std.json.Value.parse(r##"{ "id": 42, "tags": ["blood", "json"] }"##)?
assert schema.is_valid(post)
```

Write schemas as raw strings, `r##"..."##`. In a plain Blood string, `$` has to be written `$$`, which gets tedious with `$ref` and `$defs`.

## Find out what is wrong

`is_valid` answers yes or no. `validate` gives you the errors:

```blood
let draft = std.json.Value.parse(r##"{ "id": 0, "tags": ["a", "a"], "x": 1 }"##)?
let result = schema.validate(draft)

for e in result.errors {
    std.sys.Stdio.eprintln(e.format())
}
```

```text
/id (minimum): number is less than minimum
/tags (uniqueItems): array contains duplicate items
/x (false): value rejected by false schema
```

The last error comes from `"additionalProperties": false`: the value of an unexpected property is checked against the schema `false`, which rejects everything.

[Validation and output](/docs/validation/) describes the error fields and the JSON output.

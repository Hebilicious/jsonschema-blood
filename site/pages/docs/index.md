---
title: Getting started
description: Add jsonschema to a Blood package, compile a schema, and check a value against it.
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

This also fetches `regex`, the only dependency. CI builds and tests the package with Blood 0.0.21.

## Check a value

A schema and the values you check are both `std.json.Value`. Compile the schema once, then use it for as many values as you like.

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

let order = std.json.Value.parse(r##"{ "sku": "ABC-7", "price": 19.99 }"##)?
assert compiled.is_valid(order)
```

Write schemas as raw strings, `r##"..."##`. A plain Blood string needs `$$` for each `$`.

## Find out what is wrong

`is_valid` returns a `bool`. `validate` returns the errors:

```blood
let bad = std.json.Value.parse(r##"{ "sku": "abc-7", "price": 19.999 }"##)?
let result = compiled.validate(bad)

for e in result.errors {
    std.sys.Stdio.eprintln(e.format())
}
```

```text
/price (multipleOf): number is not a multiple of divisor
/sku (pattern): string does not match pattern ^[A-Z]{3}-[0-9]+$
```

Each line gives the place in the value, the rule it broke, and why. [Validation and output](/docs/validation/) has the details.

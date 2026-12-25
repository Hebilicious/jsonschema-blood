#!/usr/bin/env bash
# Blood asks for a 1 MiB stack, which a recursive schema overflows before 60 levels.
exec "$(dirname "$BLOOD_CC")/wasm-ld" "$@" -z stack-size=8388608

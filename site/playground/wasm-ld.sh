#!/usr/bin/env bash
# Links with the linker of the pinned Rust. Blood asks for a 1 MiB stack, which a recursive schema overflows before 60 levels.
set -euo pipefail

toolchain="$(dirname "$(proto bin --reporter text rust)")/.."
exec "$(echo "$toolchain"/lib/rustlib/*/bin/gcc-ld/wasm-ld)" "$@" -z stack-size=8388608

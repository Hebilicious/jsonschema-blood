# Security Policy

## Reporting a Vulnerability

Report security issues privately through GitHub Security Advisories for this repository:

<https://github.com/Hebilicious/jsonschema-blood/security/advisories/new>

Do not open a public issue for an unpatched vulnerability. Include a minimal schema and instance that reproduce the problem, the `jsonschema-blood` release or commit, and the Blood compiler version.

## Supported Versions

Security fixes target the latest `v0.2.x` release on `main`.

## Scope and Caveats

- `jsonschema-blood` is pre-1.0 (`v0.2.0`) and targets pre-alpha Blood (`0.0.21`).
- Neither this library nor the Blood compiler has undergone an independent security audit.
- The `$ref` resolver never reads the network; callers register external schemas explicitly in `Registry`.

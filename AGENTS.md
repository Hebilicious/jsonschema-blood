# Agent instructions for this repository

## Source of truth
- **Single source of truth over ADRs:** Code, tests (including the vendored official JSON Schema Draft 2020-12 Test Suite in `testdata/`), `AGENTS.md`, and `README.md` own what `jsonschema` does. Never duplicate them in an ADR.
- **Keep docs and skills in sync:** Any change that adds, removes, or alters public APIs, validation options, or documented behavior updates `README.md` and `AGENTS.md` in the same change set.
- **Anti-ADR-slop rules (`context/decisions/NNNN-title.md`):**
  - **Never create an ADR unasked.** Offer an ADR in chat when a decision is hard to reverse and resolves a real trade-off, and write nothing until the owner approves.
  - **Owner-reviewed only on `main`.** Unreviewed AI-written ADRs, session diaries, commit logs, and WIP status notes never go on `main`.

## Architecture
- **Package:** Pure-Blood JSON Schema Draft 2020-12 validator (`package.blood`, namespace `jsonschema`, single dependency `regex` from Blood's official package set).
- **Correctness bar:** Zero traps on malformed/hostile schemas or instances, exact arbitrary-precision decimal arithmetic (`multipleOf`, `minimum`/`maximum`), full Draft 2020-12 annotation propagation (`unevaluatedProperties`/`unevaluatedItems`), multi-document `Registry` support, opt-in and vocabulary-driven `format` assertions for all 19 Draft 2020-12 formats (including compile-time rejection of unknown formats under explicit `format-assertion` vocabularies), ECMA-262 regular expression support, and passing the official JSON Schema Draft 2020-12 Test Suite (`1,300/1,300` required + `910/910` optional format + `127/127` optional Draft 2020-12 tests).

## Toolchain
- **proto installs tools (`.prototools`); Moon runs every check and test (`moon run <task>`).** Never install dev toolchains outside proto.
- **Write repository scripts in Nushell (`.nu`, pinned in `.prototools`) instead of bash whenever possible**, and run every script through Moon.
- Blood checks and lints must pass with zero warnings and zero findings (`ok: 0 lint findings`). Never silence or disable a lint rule to make code pass.

## Worktrees and branches
- Every session works in its own worktree (`.worktrees/<branch>`) on its own branch.
- The main worktree (`/home/heb/GitHub/jsonschema-blood`) always stays clean.

## Branches and pull requests
- Repository: `Hebilicious/jsonschema-blood` (public). Never work directly on `main`: every change reaches `main` through a squash-merged pull request with a semantic title (`type(scope): subject`).
- **One issue = one branch and one pull request.** Stack dependent layers with `gh stack`.
- Push the branch and open a pull request before handoff; its body states the evidence and ends with `Refs: <issue id>`.
- Merge only after the owner accepts the work, or when the owner's current message says to merge without review.
- **"Merge" is atomic:** merge the pull request, pull `main` (`git -C /home/heb/GitHub/jsonschema-blood pull --ff-only origin main`), verify CI is green on `main`, and remove the worktree.

## Releases
- Releases are managed by **Kazix** (`kazix.pkl`, hosted `kazix-app` webhook mode). Never edit `version` in `package.blood` or `CHANGELOG.md` by hand; merge the Kazix release pull request (`kazix-release/main`).

## Projects
- Keep `README.md` focused on what a user needs: install, examples, public API, compliance notes, and entry commands. Never mirror `moon.yml` or enumerate every source file in `README.md`.

## Conventions
- Check changes against `.agents/skills/` guidance (`implement`, `integrate`, `pr`, `gh-stack`, `testing`, `code-review`, `razor`, `no-comments`, `writing-for-agents`, `unslop`).

## Temporary files
- Put scratch files in `.tmp/` at the repository root (git-ignored) and delete only the paths you created when done.

We use Quadratique for issues: every task is an issue there. Use the `quadratique` skill (`.agents/skills/quadratique/SKILL.md`) for anything about tasks.

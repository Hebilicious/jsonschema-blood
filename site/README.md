# jsonschema-blood site

The documentation site, built with [vaporpress](https://github.com/Hebilicious/vaporpress) and served by the Cloudflare Worker `jsonschema-blood` at [jsonschema-blood.hebilicious.workers.dev](https://jsonschema-blood.hebilicious.workers.dev).

| Command | Use |
| --- | --- |
| `moon run site:dev` | Serve the site with live reload at `http://localhost:5173` |
| `moon run site:build` | Build the site into `dist/`, and the Worker into `.cloudflare/output/` |
| `moon run site:typecheck` | Type-check the modules and the configuration |

Pages are in `pages/`. `%VERSION%` in a page becomes the version in `package.blood`.

## Deployment

[Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/) runs `site/scripts/cloudflare.sh`. A push to `main` deploys production. A push to any other branch deploys a preview at `https://<branch>-jsonschema-blood.hebilicious.workers.dev`. A build starts only when a commit changes `site/`, `package.blood`, or the toolchain and workspace files. The build variable `SKIP_DEPENDENCY_INSTALL=1` turns off the install that Workers Builds runs by itself, because its pnpm is older than the one in `.prototools` and the script installs the dependencies.

## Vue patches

vaporpress needs Vue 3.6, which is a release candidate, and the two patches in `patches/`. They come from vaporpress and apply to Vue 3.6.0-rc.17, so upgrade Vue only together with vaporpress.

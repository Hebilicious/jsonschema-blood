import { fileURLToPath } from "node:url";
import cssforge from "@hebilicious/cssforge-unplugin/vite";
import { cloudflare } from "@vaporpress/cloudflare";
import { defineConfig } from "vite";
import { siteFiles, vaporpress } from "vaporpress/vite";
import { highlight } from "./src/highlight.ts";
import { version } from "./src/version.ts";

export default defineConfig({
  build: { assetsInlineLimit: 0 },
  plugins: [
    cssforge({ config: fileURLToPath(new URL("cssforge.config.ts", import.meta.url)) }),
    vaporpress({
      root: fileURLToPath(new URL(".", import.meta.url)),
      app: "src/app.ts",
      site: "https://jsonschema-blood.hebilicious.workers.dev",
      markdown: { highlight, transformSource: (source) => source.replaceAll("%VERSION%", version) },
      headHtml: '<meta name="theme-color" content="#090909"><meta name="color-scheme" content="dark"><link rel="icon" href="/favicon.svg" type="image/svg+xml">',
      plugins: [
        siteFiles({ strict: true, llmsSections: { "/docs/": "Documentation" } }),
        cloudflare({ worker: { name: "jsonschema-blood", compatibilityDate: "2026-12-01", workersDev: true } }),
      ],
    }),
  ],
});

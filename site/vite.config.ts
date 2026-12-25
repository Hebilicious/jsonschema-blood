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
      transformHtml(html, _page, { files }) {
        const fonts = files.filter((file) => file.endsWith(".woff2"))
          .map((file) => `<link rel="preload" href="${file}" as="font" type="font/woff2" crossorigin>`);
        const ogSize = html.includes('property="og:image"') && !html.includes('property="og:image:width"')
          ? '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">'
          : "";
        return html.replace("</head>", fonts.join("") + ogSize + "</head>");
      },
      plugins: [
        siteFiles({ strict: true, image: "src/card-image.ts", cards: false, llmsSections: { "/docs/": "Documentation" } }),
        cloudflare({ worker: { name: "jsonschema-blood", compatibilityDate: "2026-12-01", workersDev: true } }),
      ],
    }),
  ],
});

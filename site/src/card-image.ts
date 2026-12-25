import type { PageImage } from "vaporpress/vite";

const cards: Record<string, { src: string; alt: string }> = {
  "/": {
    src: "/og/index.png",
    alt: "jsonschema for Blood — a Draft 2020-12 validator with exact decimals, all 19 formats, and ECMA-262 regular expressions.",
  },
  "/docs/": {
    src: "/og/docs.png",
    alt: "jsonschema for Blood — Getting started: add jsonschema to package.blood, compile a schema, and check JSON values.",
  },
  "/docs/validation/": {
    src: "/og/validation.png",
    alt: "jsonschema for Blood — Validation and output: compile schemas, handle errors, and emit Draft 2020-12 Basic JSON output.",
  },
  "/docs/registry/": {
    src: "/og/registry.png",
    alt: "jsonschema for Blood — Registry and $ref: resolve $ref and $dynamicRef across documents with zero network calls.",
  },
  "/docs/formats/": {
    src: "/og/formats.png",
    alt: "jsonschema for Blood — All 19 Draft 2020-12 formats: opt-in or format-assertion vocabulary, IDNA 2008, IRI, URI Template, and ECMA-262.",
  },
  "/docs/compliance/": {
    src: "/og/compliance.png",
    alt: "jsonschema for Blood — Compliance and limits: 1,300/1,300 required, 910/910 format, and 127/127 optional Draft 2020-12 tests pass.",
  },
};

const cardImage: PageImage = (page) => cards[page.path];

export default cardImage;

import { createCssVariablesTheme, createHighlighter } from "shiki";
import blood from "./blood.tmLanguage.json" with { type: "json" };

const highlighter = await createHighlighter({
  themes: [createCssVariablesTheme({ name: "site", variablePrefix: "--code-" })],
  langs: ["json", "sh", { ...blood, name: "blood" }],
});

export const highlight = (code: string, language: string): string =>
  highlighter.codeToHtml(code.trimEnd(), { lang: highlighter.getLoadedLanguages().includes(language) ? language : "text", theme: "site" });

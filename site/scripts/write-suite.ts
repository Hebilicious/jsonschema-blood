import { glob, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import type { Suite, SuiteGroup } from "../src/suite.ts";

interface SourceGroup {
  readonly description: string;
  readonly schema: unknown;
  readonly tests: readonly { readonly description: string; readonly data: unknown; readonly valid: boolean }[];
}

declare global {
  interface JSON {
    rawJSON(text: string): unknown;
  }
}

const root = fileURLToPath(new URL("../../testdata/JSON-Schema-Test-Suite/", import.meta.url));
const read = async (pattern: string) => (await Array.fromAsync(glob(pattern, { cwd: root }))).sort();

// Keeps the text of each number: 1.0 and 1e400 are tests of their own.
const parse = (text: string): unknown =>
  JSON.parse(text, ((_key: string, value: unknown, context: { source: string }) => (typeof value === "number" ? JSON.rawJSON(context.source) : value)) as Parameters<typeof JSON.parse>[1]);

const groups = async (pattern: string, formats: boolean): Promise<SuiteGroup[]> =>
  (
    await Promise.all(
      (await read(pattern)).map(async (file) =>
        (parse(await readFile(root + file, "utf8")) as SourceGroup[]).map((group) => ({
          file: file.replace(/^.*\/|\.json$/g, ""),
          name: group.description,
          formats,
          schema: JSON.stringify(group.schema),
          values: group.tests.map((test) => JSON.stringify(test.data)),
          tests: group.tests.map((test) => ({ name: test.description, valid: test.valid })),
        })),
      ),
    )
  ).flat();

const documents = Object.fromEntries(
  await Promise.all((await read("remotes/**/*.json")).map(async (file) => [file.replace(/^remotes/, "http://localhost:1234"), parse(await readFile(root + file, "utf8"))] as const)),
);

const suite: Suite = {
  groups: [...(await groups("tests/draft2020-12/*.json", false)), ...(await groups("tests/draft2020-12/optional/format/*.json", true))],
  documents: JSON.stringify(documents),
};
await writeFile(new URL("../playground/suite.json", import.meta.url), JSON.stringify(suite));

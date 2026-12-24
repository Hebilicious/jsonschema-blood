import suiteUrl from "../playground/suite.json?url";
import type { Validator } from "./playground.ts";

export interface SuiteTest {
  readonly name: string;
  readonly valid: boolean;
}

export interface SuiteGroup {
  readonly file: string;
  readonly name: string;
  readonly formats: boolean;
  /** JSON text, as in the suite, so that no number changes. */
  readonly schema: string;
  readonly values: readonly string[];
  readonly tests: readonly SuiteTest[];
}

export interface Suite {
  readonly groups: readonly SuiteGroup[];
  readonly documents: string;
}

let loading: Promise<Suite> | undefined;

/** The official JSON Schema Test Suite from testdata/. The first call downloads it. */
export const loadSuite = (): Promise<Suite> =>
  (loading ??= fetch(suiteUrl)
    .then((response) => (response.ok ? (response.json() as Promise<Suite>) : Promise.reject(new Error(`The suite did not load: ${response.status}`))))
    .catch((error: unknown) => {
      loading = undefined;
      throw error;
    }));

/** Runs one group. A test passes when the validator agrees with the suite. */
export const runGroup = ({ validateEach }: Validator, suite: Suite, group: SuiteGroup): readonly boolean[] => {
  const documents = group.schema.includes("localhost:1234") ? suite.documents : "{}";
  const verdicts = validateEach({ schema: group.schema, value: `[${group.values.join()}]`, documents, formats: group.formats });
  return group.tests.map((test, index) => verdicts[index] === test.valid);
};

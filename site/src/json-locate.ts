import { jsonTokens } from "./json-tokens.ts";

export interface Range {
  readonly start: number;
  readonly end: number;
}

/** The place of the value at a JSON Pointer in valid JSON text. */
export const locate = (text: string, pointer: string): Range | undefined => {
  const wanted = pointer.split("/").slice(1).map((part) => part.replaceAll("~1", "/").replaceAll("~0", "~"));
  const open: { start: number; key: string; index: number; list: boolean; matched: number }[] = [];
  let at = 0;
  for (const { text: piece, kind } of jsonTokens(text)) {
    const start = at;
    at += piece.length;
    if (kind === "plain") continue;
    const parent = open.at(-1);
    if (kind === "key" && parent) {
      parent.key = JSON.parse(piece) as string;
      continue;
    }
    if (piece === "," && parent) parent.index += 1;
    if (piece === "," || piece === ":") continue;
    if (piece === "}" || piece === "]") {
      const closed = open.pop();
      if (closed?.matched === wanted.length) return { start: closed.start, end: at };
      continue;
    }
    const matched = !parent ? 0 : parent.matched === open.length - 1 && wanted[parent.matched] === (parent.list ? String(parent.index) : parent.key) ? parent.matched + 1 : -1;
    if (piece === "{" || piece === "[") open.push({ start, key: "", index: 0, list: piece === "[", matched });
    else if (matched === wanted.length) return { start, end: at };
  }
  return undefined;
};

export interface Token {
  readonly text: string;
  readonly kind: "key" | "string" | "number" | "literal" | "punctuation" | "plain";
}

const pattern = /("(?:[^"\\\n]|\\.)*"?)(?=(\s*:)?)|(-?\d[\d.eE+-]*)|\b(true|false|null)\b|([{}[\],:])|(\s+|.)/gsu;

/** Splits JSON into coloured pieces. Joined again, the pieces are the text, also when it is not valid JSON. */
export const jsonTokens = (text: string): Token[] =>
  Array.from(text.matchAll(pattern), ([piece, string, colon, number, literal, punctuation]) => ({
    text: piece,
    kind: string ? (colon ? "key" : "string") : number ? "number" : literal ? "literal" : punctuation ? "punctuation" : "plain",
  }));

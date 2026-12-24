import { readFileSync } from "node:fs";

const manifest = readFileSync(new URL("../../package.blood", import.meta.url), "utf8");
const found = /version:\s*"([^"]+)"/.exec(manifest)?.[1];
if (found === undefined) throw new Error("package.blood has no version.");

export const version = found;

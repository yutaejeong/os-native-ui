import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const src = join(import.meta.dirname, "../src");
/** React 훅은 이 파일에만 둔다 */
const HOOKS = "index.ts";
const files = ["icons.ts", ...readdirSync(join(src, "behaviors")).filter((f) => f !== HOOKS).map((f) => `behaviors/${f}`)];

describe("React 없이도 쓰는 코드", () => {
  it.each(files)("%s는 React를 가져오지 않는다", (file) => {
    const from = [...readFileSync(join(src, file), "utf8").matchAll(/from "([^"]+)"/g)].map((m) => m[1]!);
    expect(from.filter((f) => /^react|\.\.\/(components|NativeUI)|\/index\.js$/.test(f))).toEqual([]);
  });
});

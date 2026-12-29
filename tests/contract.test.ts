import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { contract, DESIGNS } from "../src/styles/contract.js";
import { checkCss, format } from "../tools/check-css.js";

const path = (name: string) => join(import.meta.dirname, `../src/styles/${name}.css`);
const read = (name: string) => readFileSync(path(name), "utf8");

// CSS를 쓰기 전(1라운드)에만 건너뛴다. 하나라도 생기면 모두 있어야 한다
const started = ["base", ...DESIGNS].some((name) => existsSync(path(name)));

it.skipIf(!started)("모든 디자인이 계약을 빠짐없이 구현한다", () => {
  const designs = Object.fromEntries(DESIGNS.map((d) => [d, read(d)]));
  expect(checkCss(contract, { base: read("base"), designs }).map(format)).toEqual([]);
});

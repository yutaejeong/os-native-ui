import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import * as library from "../src/index.js";
import { entries } from "../site/catalog.js";
import natives from "../site/natives.json";

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
/** README의 컴포넌트 표: 이름 → 네 플랫폼의 설명 */
const rows = (path: string) =>
  Object.fromEntries(
    [...read(path).matchAll(/^\| `([A-Z]\w+)`[^|]*\|(.+)\|$/gm)].map(([, name, cells]) => [name, cells!.split("|").map((c) => c.trim().replace(/ ¹$/, ""))]),
  );

describe("문서 사이트", () => {
  it("공개한 컴포넌트가 모두 있다", () => {
    const covered = new Set(entries.flatMap((e) => [e.name, ...e.props.map((p) => p.name)]));
    const components = Object.keys(library).filter((name) => /^[A-Z][a-z]/.test(name));
    expect(components.filter((name) => !covered.has(name))).toEqual([]);
  });
  it("예제 파일과 목록이 서로 맞는다", () => {
    const files = readdirSync(new URL("../site/examples", import.meta.url)).map((f) => f.replace(".tsx", "")).filter((f) => f !== "icons");
    expect(entries.flatMap((e) => e.examples.map((x) => x.file)).sort()).toEqual(files.sort());
  });
  it("플랫폼별 설명이 두 README의 표와 같다", () => {
    const [en, ko] = [rows("README.md"), rows("README.ko.md")];
    expect(natives).toEqual(Object.fromEntries(Object.keys(en).map((name) => [name, { en: en[name], ko: ko[name] }])));
  });
});

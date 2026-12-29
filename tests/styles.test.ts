import { readFileSync } from "node:fs";
import { join } from "node:path";
import postcss, { type Declaration } from "postcss";
import { describe, expect, it } from "vitest";
import { DESIGNS } from "../src/styles/contract.js";

/** 계약 검사로는 잡히지 않는, 한 번 틀렸던 그림들 */
const decls = (file: string, test: (d: Declaration) => boolean) => {
  const found: string[] = [];
  postcss.parse(readFileSync(join(import.meta.dirname, `../src/styles/${file}.css`), "utf8")).walkDecls((d) => {
    if (test(d)) found.push(`${file}: ${d.prop}: ${d.value}`);
  });
  return found;
};
const all = (test: (d: Declaration) => boolean) => ["base", ...DESIGNS].flatMap((f) => decls(f, test));

describe("그림", () => {
  it("1px보다 얇은 선은 테두리로 긋는다. 면으로 그리면 화소 사이에 걸려 사라진다", () => {
    const thin = (v: string) => /^0?\.\d+px$/.test(v);
    expect(all((d) => /^(block-size|inline-size|height|width)$/.test(d.prop) && thin(d.value))).toEqual([]);
    const used = all((d) => d.value.includes("var(--nui-list-item-separator-width)"));
    expect(used).toHaveLength(1);
    expect(used[0]).toMatch(/border-block-end/);
  });
  it("라벨이 있는 테두리도 모서리 토큰을 따른다", () => {
    const radius = decls("android", (d) => d.prop === "border-radius" && /__outline$/.test((d.parent as { selector?: string }).selector ?? ""));
    expect(radius).toEqual(["android: border-radius: var(--nui-text-field-outline-radius)"]);
  });
  it("진행 막대는 0보다 크면 굵기만큼은 보인다", () => {
    const [end] = decls("base", (d) => d.prop === "--_end");
    expect(end).toContain("var(--nui-progress-height)");
    expect(decls("base", (d) => d.prop === "inline-size" && d.value === "var(--_end)")).toHaveLength(1);
  });
});

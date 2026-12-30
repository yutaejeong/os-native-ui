import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { onColor } from "../src/accent.js";
import { DESIGNS } from "../src/styles/contract.js";
import { contrast, readTokens } from "../tools/contrast.js";

const css = `
:where([data-nui-design="a"]) {
  --nui-bg: light-dark(#fff, #000);
  --nui-base: #0088ff;
  --nui-accent-text: var(--nui-base);
  --nui-half: rgb(0 0 0 / .5);
  --nui-mix: color-mix(in srgb, #000 50%, #fff);
}
@media (prefers-contrast: more) { :where([data-nui-design="a"]) { --nui-base: #1e6ef4 } }`;

it("var, light-dark, 투명도, color-mix를 풀어 대비를 잰다", () => {
  const t = readTokens(css);
  expect(contrast("accent-text", ["bg"], t, "light")).toBeCloseTo(3.52, 2);
  expect(contrast("accent-text", ["bg"], readTokens(css, true), "light")).toBeCloseTo(4.57, 2);
  expect(contrast("bg", ["bg"], t, "dark")).toBe(1);
  expect(contrast("half", ["bg"], t, "light")).toBeCloseTo(contrast("mix", ["bg"], t, "light"), 5);
  expect(contrast("bg", ["half", "bg"], t, "light")).toBeCloseTo(contrast("bg", ["mix"], t, "light"), 5);
  expect(() => contrast("none", ["bg"], t, "light")).toThrow("--nui-none");
});

it("강조색 위의 글자는 읽을 수 있는 쪽을 고른다", () => {
  expect(["#d0021b", "#ffcc00", "rgb(0, 0, 0)", "#fff"].map(onColor)).toEqual(["#ffffff", "#000000", "#ffffff", "#000000"]);
  expect(["oklch(50% .2 20)", "var(--x)", "#ff000080"].map(onColor)).toEqual([undefined, undefined, undefined]);
});

/**
 * 4.5:1에 못 미치지만 플랫폼의 공식 색이라 그대로 두는 짝. 색의 출처는 docs/guidelines.md.
 * `prefers-contrast: more`에는 예외가 없다.
 * Windows는 눌린 글자의 투명도(--nui-button-content-opacity-press)를 넣지 않은 값이라 실제는 더 낮다. WinUI의 조합 그대로다.
 */
const allowed: Record<string, RegExp> = {
  ios: /^light (text-secondary|(accent|danger|success|warning)-text) |^light on-(accent|danger|(neutral|accent|danger|success|warning)-soft) |^dark on-(accent|danger|neutral-soft|danger-soft) /,
  macos: /^(light|dark) on-(accent|danger) /,
  android: /^$/,
  windows: /^light on-accent accent-press$/,
};
/** 예외라도 이보다 낮아지면 안 된다. 지금 가장 낮은 값 */
const floor: Record<string, number> = { ios: 2.43, macos: 3.23, android: 4.5, windows: 3.82 };

const tones = ["neutral", "accent", "danger", "success", "warning"];
const pairs: [string, string[]][] = [
  ...["text", "text-secondary", ...tones.map((t) => `${t}-text`)].flatMap((f): [string, string[]][] => [[f, ["bg"]], [f, ["surface", "bg"]]]),
  ...tones.flatMap((t) =>
    ["", "-soft"].flatMap((soft) => ["", "-hover", "-press"].map((s): [string, string[]] => [`on-${t}${soft}`, [`${t}${soft}${s}`, "bg"]])),
  ),
];

/** 켜진 단추. 이름에 color-가 없다 */
const selected = ["plain", "secondary", "outline"].map((v): [string, string] => [`button-${v}-fg-selected`, `button-${v}-bg-selected`]);

for (const design of DESIGNS) {
  it.each([false, true])(`${design}: 글자와 면의 대비 (대비 증가 %s)`, (more) => {
    const tokens = readTokens(readFileSync(join(import.meta.dirname, `../src/styles/${design}.css`), "utf8"), more);
    const low = (["light", "dark"] as const).flatMap((scheme) =>
      pairs
        .map(([fg, on]) => ({ name: `${scheme} ${fg} ${on[0]}`, value: contrast(`color-${fg}`, on.map((n) => `color-${n}`), tokens, scheme) }))
        .filter(({ value }) => value < 4.5),
    );
    for (const scheme of ["light", "dark"] as const)
      for (const [fg, bg] of selected) {
        const value = contrast(fg, [bg, "color-bg"], tokens, scheme);
        // iOS는 강조색 위의 흰 글자라 공식 색의 예외와 같다
        expect(value, `${scheme} ${fg}`).toBeGreaterThanOrEqual(more || design !== "ios" ? 4.5 : floor.ios!);
      }
    const bad = low.filter(({ name, value }) => more || !allowed[design]!.test(name) || value < floor[design]! - 0.005);
    expect(bad.map(({ name, value }) => `${name} ${value.toFixed(2)}`)).toEqual([]);
  });
}

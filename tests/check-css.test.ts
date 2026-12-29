import { describe, expect, it } from "vitest";
import type { ContractSpec } from "../src/styles/contract.js";
import { checkCss } from "../tools/check-css.js";

const contract: ContractSpec = {
  tokens: { color: ["accent"], box: ["radius"] },
  inputs: { "--nui-accent": "소비자의 강조색" },
  run: { "--nui-run-value": "값" },
  components: {
    box: { parts: ["icon"], attrs: { size: { values: ["small", "large"], default: "small" }, pressed: true }, focusable: ["root"] },
  },
};

const BASE = `
[data-nui-scheme="dark"] { color-scheme: dark }
.nui-scope { display: contents }
[data-nui-accent] { --nui-color-accent: var(--nui-accent) }
.nui-box { --_h: 40px; height: var(--_h); width: var(--nui-run-value); border-radius: var(--nui-box-radius) }
.nui-box__icon > svg { width: 1em; color: var(--nui-color-accent) }
.nui-box:where([data-size="large"]) { --_h: 50px }
.nui-box:where([data-pressed])::before { opacity: .8 }
`;
const tokens = (d: string) => `:where([data-nui-design="${d}"]) { --nui-color-accent: light-dark(red, pink); --nui-box-radius: 4px }\n`;
const scope = (css: string, d = "a") => `@scope ([data-nui-design="${d}"]) to (:scope [data-nui-design]) { ${css} }`;

const run = ({ a = tokens("a"), base = BASE, spec = contract } = {}) =>
  checkCss(spec, { base, designs: { a, b: tokens("b") } }).map((p) => `${p.file} ${p.code} ${p.what}`);
const inA = (css: string) => run({ a: tokens("a") + css });
const inBase = (css: string) => run({ base: BASE + css });

describe("CSS 계약 검사", () => {
  it("지키면 조용하다", () => {
    expect(run()).toEqual([]);
  });

  describe("토큰", () => {
    it("빠진 것", () => {
      expect(run({ a: tokens("a").replace("--nui-box-radius: 4px", "") })).toEqual(["a token-missing --nui-box-radius"]);
    });
    it("@media 안에만 있으면 정의한 것이 아니다", () => {
      const a = tokens("a").replace("--nui-box-radius: 4px", "") +
        `@media (prefers-contrast: more) { :where([data-nui-design="a"]) { --nui-box-radius: 0 } }`;
      expect(run({ a })).toEqual(["a token-missing --nui-box-radius"]);
    });
    it("남는 것, 오타, 아무도 읽지 않는 것", () => {
      expect(inA(`[data-nui-design="a"] { --nui-extra: 1 }`)).toEqual(["a token-extra --nui-extra"]);
      expect(inA(`[data-nui-design="a"] { --nui-run-value: 1 }`)).toEqual(["a token-extra --nui-run-value"]);
      expect(inBase(`.nui-box { color: var(--nui-typo) }`)).toEqual(["base token-unknown --nui-typo"]);
      expect(run({ base: BASE.replace("var(--nui-box-radius)", "0") })).toEqual(["contract token-unused --nui-box-radius"]);
    });
    it("정의할 수 없는 자리", () => {
      expect(inBase(`.nui-box { --nui-box-radius: 1px }`)).toEqual(["base token-misplaced --nui-box-radius"]);
      expect(inA(scope(`.nui-box { --nui-color-accent: red }`))).toEqual(["a token-misplaced --nui-color-accent"]);
      expect(inA(`@container (width > 600px) { ${scope(`.nui-box { --nui-box-radius: 1px }`)} }`)).toEqual([]);
    });
    it("디자인 용어가 든 이름", () => {
      const spec = { ...contract, tokens: { ...contract.tokens, glass: ["bg"] } } as ContractSpec;
      expect(run({ spec })).toContain("contract term --nui-glass-bg");
    });
  });

  describe("클래스와 data 속성", () => {
    it("base가 빠뜨린 것", () => {
      expect(run({ base: BASE.replace(".nui-box__icon > svg", ".nui-box > svg") })).toEqual(["base class-missing .nui-box__icon"]);
      expect(run({ base: BASE.replace(`"large"`, `"small"`) })).toEqual([`base attr-missing box [data-size="large"]`]);
      expect(run({ base: BASE.replace("[data-pressed]", ":active") })).toEqual(["base attr-missing box [data-pressed]"]);
    });
    it("계약에 없는 것", () => {
      expect(inA(scope(`.nui-box__label { color: red }`))).toEqual(["a class-extra .nui-box__label"]);
      expect(inBase(`.nui-box:not([data-size="huge"]):is([data-open]) { color: red }`)).toEqual([
        `base attr-extra box [data-size="huge"]`,
        "base attr-extra box [data-open]",
      ]);
      expect(inBase(`.nui-box[data-pressed="yes"] { color: red }`)).toEqual([`base attr-extra box [data-pressed="yes"]`]);
      expect(inBase(`.nui-box > [data-pressed] { color: red }`)[0]).toMatch("base attr-orphan [data-pressed]");
    });
  });

  it.each(["*", "body", "button", ":root", ".nui-box button", ".nui-box *", ".nui-box + p", ".mine", ".nui-box, a"])(
    "전역 선택자 %s",
    (selector) => {
      for (const found of [inBase(`${selector} { color: red }`), inA(scope(`${selector} { color: red }`))]) {
        expect(found.length).toBeGreaterThan(0);
        expect(found.every((p) => p.includes(" global-selector "))).toBe(true);
      }
    },
  );
  it("페이지 전체에 닿는 @규칙", () => {
    expect(inBase(`@keyframes spin { to { rotate: 1turn } } @keyframes nui-spin { to { rotate: 1turn } }`)).toEqual([
      "base global-selector @keyframes spin",
    ]);
    expect(inBase(`@font-face { font-family: x }`)).toEqual(["base unsupported @font-face"]);
    expect(inBase(`@layer x { .nui-box { color: red } }`)).toEqual(["base unsupported @layer"]);
    expect(inBase(`.nui-box { &:hover { color: red } }`)).toEqual(["base unsupported 중첩 규칙 &:hover"]);
  });

  it.each([
    `.nui-box { color: red }`,
    `[data-nui-design="a"] .nui-box { color: red }`,
    `.nui-box[data-nui-design="a"] { color: red }`,
    `[data-nui-design="b"] { --nui-box-radius: 1px }`,
    `[data-nui-scheme="dark"] { --nui-box-radius: 1px }`,
    `[data-nui-design="a"] { color: red }`,
    scope(`.nui-box { color: red }`, "b"),
    `@scope ([data-nui-design="a"]) { .nui-box { color: red } }`,
    scope(`[data-nui-design="b"] .nui-box { color: red }`),
  ])("디자인 범위 누출 %s", (css) => {
    expect(inA(css).some((p) => p.startsWith("a design-leak"))).toBe(true);
  });
  it("보이는 순서와 초점 순서를 어긋나게 하는 것", () => {
    expect(inBase(`.nui-box { order: 1 }`)).toEqual(["base focus-order .nui-box { order: 1 }"]);
    expect(inA(scope(`.nui-box__icon { flex-flow: row-reverse }`))).toEqual(["a focus-order .nui-box__icon { flex-flow: row-reverse }"]);
    expect(inBase(`.nui-box__icon { order: 1 }`)).toEqual([]);
  });
  it("번들러가 뜻을 바꾸는 선택자", () => {
    expect(inBase(`.nui-box:where(:dir(rtl)) { color: red }`)).toEqual(["base unsupported :dir() (.nui-box:where(:dir(rtl)))"]);
    expect(
      inBase(`.nui-box:where([dir="rtl"], [dir="rtl"] *):where(:not([dir="rtl"] [dir="ltr"], [dir="rtl"] [dir="ltr"] *)) { color: red }`),
    ).toEqual([]);
  });
  it("base는 디자인을 모른다", () => {
    expect(inBase(`[data-nui-design="a"] .nui-box { color: red }`)).toEqual([`base design-in-base [data-nui-design="a"] .nui-box`]);
    expect(inBase(scope(`.nui-box { color: red }`))[0]).toMatch("base design-in-base @scope");
  });
});

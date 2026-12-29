import { expect, expectTypeOf, it } from "vitest";
import { partsOf } from "../src/parts.js";

const contract = {
  tokens: {},
  inputs: {},
  run: {},
  components: { box: { parts: ["label"], attrs: { size: { values: ["small", "large"] }, open: true } } },
} as const;
const nui = partsOf<typeof contract>()("box");

it("클래스와 data 속성을 계약의 이름대로 만든다", () => {
  expect(nui()).toEqual({ className: "nui-box" });
  expect(nui("root", { size: "large", open: true }, "mine")).toEqual({ className: "nui-box mine", "data-size": "large", "data-open": "" });
  expect(nui("label", { open: false, size: undefined })).toEqual({ className: "nui-box__label" });
});

it("계약에 없는 이름은 타입 오류다", () => {
  expectTypeOf(nui).parameter(0).toEqualTypeOf<"root" | "label" | undefined>();
  // @ts-expect-error 없는 값
  nui("root", { size: "huge" });
  // @ts-expect-error 없는 속성
  nui("root", { closed: true });
});

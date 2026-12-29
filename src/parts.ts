import type { ComponentSpec, ContractSpec, contract } from "./styles/contract.js";

type AttrsOf<C extends ComponentSpec> = {
  [K in keyof C["attrs"]]?: C["attrs"][K] extends { values: readonly (infer V)[] } ? V : boolean;
};

/** 계약에 있는 부분과 data 속성만 받는다. 없는 이름은 타입 오류다 */
export type PartFn<C extends ComponentSpec> = (
  part?: "root" | C["parts"][number],
  attrs?: AttrsOf<C>,
  className?: string,
) => { className: string };

export const partsOf =
  <S extends ContractSpec>() =>
  <N extends keyof S["components"] & string>(name: N): PartFn<S["components"][N]> =>
  (part = "root", attrs, className) => {
    const own = part === "root" ? `nui-${name}` : `nui-${name}__${part}`;
    const out: { className: string; [data: `data-${string}`]: string } = { className: className ? `${own} ${className}` : own };
    for (const [key, value] of Object.entries(attrs ?? {})) {
      if (value === true) out[`data-${key}`] = "";
      else if (typeof value === "string") out[`data-${key}`] = value;
    }
    return out;
  };

/**
 * 컴포넌트가 클래스와 data 속성을 붙이는 유일한 길.
 * `const nui = parts("button")` → `<button {...nui("root", { size }, className)}>`, `<span {...nui("label")}>`
 */
export const parts = partsOf<typeof contract>();

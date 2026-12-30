import postcss, { type AtRule, type Declaration, type Rule } from "postcss";
import parser, { type Attribute, type ClassName, type Node, type Selector } from "postcss-selector-parser";
import { tokenNames, type ContractSpec } from "../src/styles/contract.ts";

export type Code =
  /** 디자인이 정의하지 않은 토큰 */
  | "token-missing"
  /** 계약에 없는데 정의한 토큰 */
  | "token-extra"
  /** 계약에 없는데 읽은 변수 */
  | "token-unknown"
  /** 아무 CSS도 읽지 않는 토큰 */
  | "token-unused"
  /** 정의할 수 없는 자리의 토큰 */
  | "token-misplaced"
  /** base가 구현하지 않은 클래스 */
  | "class-missing"
  | "class-extra"
  /** base가 구현하지 않은 data 속성이나 값 */
  | "attr-missing"
  | "attr-extra"
  /** 어느 컴포넌트의 것인지 알 수 없는 data 속성 */
  | "attr-orphan"
  /** 소비자의 페이지에 닿는 선택자나 이름 */
  | "global-selector"
  /** 중첩된 다른 디자인에 닿는 규칙 */
  | "design-leak"
  /** base가 디자인 이름을 안다 */
  | "design-in-base"
  /** 초점 받는 부분의 자리를 바꿔 보이는 순서와 초점 순서가 어긋난다 */
  | "focus-order"
  /** 디자인 용어가 들어간 이름 */
  | "term"
  | "unsupported";

export interface Problem {
  code: Code;
  /** "base", "contract" 또는 디자인 이름 */
  file: string;
  /** 문제가 된 이름이나 선택자 */
  what: string;
  line?: number;
}

/** 공급자가 쓰는 클래스. 계약에 적지 않는다 */
const SYSTEM = new Set(["nui-scope", "nui-layer"]);
/** 한 디자인의 용어와 색 이름. 이름은 역할로 짓는다(docs/interface.md 3.1) */
const TERMS = new Set(["tint", "container", "acrylic", "glass", "elevation", "mica", "ripple", "blue", "ios", "macos", "android", "windows"]);

/** 선택자를 조합자(공백, >, +, ~)로 나눈다 */
function compounds(selector: Selector): { nodes: Node[]; combinator: string }[] {
  const out: { nodes: Node[]; combinator: string }[] = [{ nodes: [], combinator: "" }];
  for (const node of selector.nodes) {
    if (node.type === "combinator") out.push({ nodes: [], combinator: node.value.trim() || " " });
    else out[out.length - 1]!.nodes.push(node);
  }
  return out;
}

/** 이 요소 자신에 대한 조건. :is()와 :where()는 펼치고, :not()과 :has()는 남의 이야기라 보지 않는다 */
function own(nodes: Node[]): Node[] {
  return nodes.flatMap((n) =>
    n.type === "pseudo" && (n.value === ":is" || n.value === ":where")
      ? n.nodes.flatMap((s) => own(compounds(s).at(-1)!.nodes))
      : [n],
  );
}

const classesOf = (nodes: Node[]) =>
  own(nodes)
    .filter((n): n is ClassName => n.type === "class")
    .map((n) => n.value)
    .filter((c) => c.startsWith("nui-"));

const attrsOf = (nodes: Node[]) => own(nodes).filter((n): n is Attribute => n.type === "attribute");

const componentOf = (cls: string) => cls.slice(4).split("__")[0]!;

const atRulesAbove = (rule: Rule) => {
  const out: AtRule[] = [];
  for (let p = rule.parent; p && p.type !== "root"; p = p.parent as typeof p) if (p.type === "atrule") out.push(p as AtRule);
  return out;
};

const SCOPE = /^\(\s*\[data-nui-design=["']?([\w-]+)["']?\]\s*\)\s+to\s+\(\s*:scope\s+\[data-nui-design\]\s*\)$/;

/**
 * CSS가 계약(contract.ts)을 지키는지 본다.
 *
 * base.css
 * - 계약의 모든 클래스와 data 속성(값마다)에 선택자가 있고, 계약에 없는 이름은 없다. 디자인 이름을 모른다.
 * - 토큰은 [data-nui-accent](소비자의 강조색)에서만 정의한다.
 * 디자인 파일
 * - `:where([data-nui-design="ios"])` 안에 계약의 모든 토큰을 정의한다. 여기에는 토큰 말고 다른 것이 오지 않는다.
 * - 토큰으로 안 되는 장식은 `@scope ([data-nui-design="ios"]) to (:scope [data-nui-design])` 안에만 쓴다.
 *   그 안에서 컴포넌트 토큰(`--nui-button-*`)을 그 컴포넌트에 다시 정의하는 것은 된다(너비에 따라 바뀌는 막대).
 * 공통
 * - 선택자가 고르는 것은 .nui- 요소이거나 그 바로 아래 자식(`.nui-icon > svg`)이다.
 * - 초점 받는 부분에 order를, 어디에도 *-reverse를 쓰지 않는다.
 * - :dir() 대신 [dir] 속성을 본다. 번들러가 :dir()을 :lang()으로 바꾼다.
 * - 한 규칙 안의 임시 값은 `--_이름`으로 쓴다.
 */
export function checkCss(contract: ContractSpec, files: { base: string; designs: Record<string, string> }): Problem[] {
  const problems: Problem[] = [];
  const tokens = new Set(tokenNames(contract));
  const readable = new Set([...tokens, ...Object.keys(contract.inputs), ...Object.keys(contract.run)]);
  const read = new Set<string>();

  for (const name of [
    ...readable,
    ...Object.entries(contract.components).flatMap(([c, spec]) => [
      `nui-${c}`,
      ...spec.parts.map((p) => `nui-${c}__${p}`),
      ...Object.keys(spec.attrs).map((a) => `data-${a}`),
    ]),
  ]) {
    if (name.split(/[-_]+/).some((word) => TERMS.has(word))) problems.push({ code: "term", file: "contract", what: name });
  }

  const isFocusable = (cls: string) => {
    const [name, part = "root"] = cls.slice(4).split("__") as [string, string?];
    return !!contract.components[name]?.focusable?.includes(part);
  };

  const scan = (css: string, file: string, design: string | null) => {
    const defined = new Set<string>();
    const classes = new Set<string>();
    /** `component|attr|value`. 켜고 끄는 속성은 value가 빈 문자열 */
    const attrs = new Set<string>();
    const report = (code: Code, what: string, line?: number) => problems.push({ code, file, what, line });
    const root = postcss.parse(css);

    root.walkAtRules((at) => {
      const line = at.source?.start?.line;
      if (["font-face", "import", "layer"].includes(at.name)) report("unsupported", `@${at.name}`, line);
      if (/keyframes$/.test(at.name) && !at.params.startsWith("nui-")) report("global-selector", `@keyframes ${at.params}`, line);
      if (at.name === "property" && !at.params.startsWith("--nui-")) report("global-selector", `@property ${at.params}`, line);
      if (at.name === "scope") {
        const target = SCOPE.exec(at.params)?.[1];
        if (!design || target !== design) report(design ? "design-leak" : "design-in-base", `@scope ${at.params}`, line);
      }
    });

    root.walkRules((rule) => {
      const line = rule.source?.start?.line;
      const above = atRulesAbove(rule);
      if (above.some((a) => /keyframes$/.test(a.name))) return;
      if (rule.parent?.type === "rule") {
        report("unsupported", `중첩 규칙 ${rule.selector}`, line);
        return;
      }
      const scoped = above.some((a) => a.name === "scope");
      /** 이 규칙이 꾸미는 클래스 */
      const targets = new Set<string>();
      /** 그 컴포넌트들 */
      const owners = new Set<string>();
      let onAccent = true;

      parser((list) => {
        list.each((selector) => {
          const text = selector.toString().trim();
          const chain = compounds(selector);
          // 대상에서 > 만 거슬러 올라가 처음 만나는 nui 요소
          let i = chain.length - 1;
          const isNui = (nodes: Node[]) =>
            classesOf(nodes).length > 0 || attrsOf(nodes).some((a) => a.attribute.startsWith("data-nui-"));
          while (i > 0 && !isNui(chain[i]!.nodes) && chain[i]!.combinator === ">") i--;
          const anchor = chain[i]!.nodes;

          if (!isNui(anchor)) report("global-selector", text, line);
          else if (design && !scoped) {
            // 토큰 정의. 범위 요소 하나만 고른다
            const gate = attrsOf(anchor).find((a) => a.attribute === "data-nui-design");
            if (chain.length > 1 || classesOf(anchor).some((c) => !SYSTEM.has(c)) || gate?.value !== design || gate.operator !== "=")
              report("design-leak", text, line);
          }
          if (!attrsOf(anchor).some((a) => a.attribute === "data-nui-accent")) onAccent = false;
          classesOf(anchor).forEach((c) => {
            targets.add(c);
            owners.add(componentOf(c));
          });

          // Vite와 Next.js의 Lightning CSS가 :dir()을 언어 목록으로 바꿔 dir 속성을 못 본다
          selector.walkPseudos((n) => {
            if (n.value === ":dir") report("unsupported", `:dir() (${text})`, line);
          });
          selector.walkClasses((c) => {
            if (!c.value.startsWith("nui-")) report("global-selector", `.${c.value} (${text})`, line);
            else if (!SYSTEM.has(c.value)) classes.add(c.value);
          });
          // 속성은 :not(), :has() 안에 있어도 쓴 것으로 친다
          selector.walkAttributes((a) => {
            if (a.attribute === "data-nui-design" && (!design || scoped)) {
              // @scope가 이미 디자인을 정했다. 안에서 또 적으면 중첩을 겨눈 것이다
              report(design ? "design-leak" : "design-in-base", text, line);
            }
            if (!a.attribute.startsWith("data-") || a.attribute.startsWith("data-nui-")) return;
            // 같은 요소의 클래스. 괄호 안에 클래스가 없으면 괄호가 붙은 요소를 본다
            let mine: string[] = [];
            for (let n: Node | undefined = a; n && !mine.length; n = n.parent as Node | undefined) {
              const sel = n.parent;
              if (sel?.type !== "selector") continue;
              mine = classesOf(compounds(sel as Selector).find((c) => c.nodes.includes(n!))?.nodes ?? []);
            }
            if (!mine.length) report("attr-orphan", `[${a.attribute}] (${text})`, line);
            for (const cls of mine) attrs.add(`${componentOf(cls)}|${a.attribute.slice(5)}|${a.value ?? ""}`);
          });
        });
      }).processSync(rule.selector);

      rule.walkDecls((d: Declaration) => {
        const at = d.source?.start?.line;
        if (!d.prop.startsWith("--")) {
          if (design && !scoped) report("design-leak", `${rule.selector} { ${d.prop} }`, at);
          // 뒤집힌 배치는 안쪽 전체의 순서를 바꾸므로 어디서도 쓰지 않는다
          const reversed = /-reverse\b/.test(d.value) && /^(flex-direction|flex-flow|flex-wrap)$/.test(d.prop);
          const moved = d.prop === "order" && d.value !== "0" && [...targets].some(isFocusable);
          if (reversed || moved) report("focus-order", `${rule.selector} { ${d.prop}: ${d.value} }`, at);
          return;
        }
        if (d.prop.startsWith("--_")) return;
        if (!tokens.has(d.prop)) {
          report("token-extra", d.prop, at);
        } else if (design && !scoped) {
          // @media 안의 값은 기본값이 아니므로 정의한 것으로 치지 않는다
          if (!above.length) defined.add(d.prop);
        } else {
          const local = design && owners.size > 0 && [...owners].every((c) => d.prop.startsWith(`--nui-${c}-`));
          if (!local && !(!design && onAccent)) report("token-misplaced", d.prop, at);
        }
      });
    });

    root.walkDecls((d) => {
      for (const [, name] of d.value.matchAll(/var\(\s*(--[\w-]+)/g)) {
        if (name!.startsWith("--_")) continue;
        read.add(name!);
        if (!readable.has(name!)) report("token-unknown", name!, d.source?.start?.line);
      }
    });

    for (const cls of classes) {
      const [name, part] = cls.slice(4).split("__") as [string, string?];
      const c = Object.hasOwn(contract.components, name) ? contract.components[name] : undefined;
      if (!c || (part !== undefined && !c.parts.includes(part))) report("class-extra", `.${cls}`);
    }
    for (const key of attrs) {
      const [name, attr, value] = key.split("|") as [string, string, string];
      const c = Object.hasOwn(contract.components, name) ? contract.components[name] : undefined;
      if (!c) continue;
      const spec = Object.hasOwn(c.attrs, attr) ? c.attrs[attr] : undefined;
      // 값 없는 [data-size]는 값이 있는 속성에도 쓸 수 있다
      const ok = spec && (value === "" || (spec !== true && spec.values.includes(value)));
      if (!ok) report("attr-extra", `${name} [data-${attr}${value && `="${value}"`}]`);
    }
    return { defined, classes, attrs };
  };

  const base = scan(files.base, "base", null);
  for (const [name, c] of Object.entries(contract.components)) {
    for (const cls of [`nui-${name}`, ...c.parts.map((p) => `nui-${name}__${p}`)]) {
      if (!base.classes.has(cls)) problems.push({ code: "class-missing", file: "base", what: `.${cls}` });
    }
    for (const [attr, spec] of Object.entries(c.attrs)) {
      const values = spec === true ? [""] : spec.values.filter((v) => v !== spec.default);
      for (const v of values) {
        if (!base.attrs.has(`${name}|${attr}|${v}`))
          problems.push({ code: "attr-missing", file: "base", what: `${name} [data-${attr}${v && `="${v}"`}]` });
      }
    }
  }
  for (const [design, css] of Object.entries(files.designs)) {
    const { defined } = scan(css, design, design);
    for (const token of tokens) {
      if (!defined.has(token)) problems.push({ code: "token-missing", file: design, what: token });
    }
  }
  for (const token of tokens) {
    if (!read.has(token)) problems.push({ code: "token-unused", file: "contract", what: token });
  }
  return problems;
}

export const format = (p: Problem) =>
  `${p.file}${p.file === "contract" ? ".ts" : ".css"}${p.line ? `:${p.line}` : ""} ${p.code} ${p.what}`;

import postcss, { type AtRule, type Rule } from "postcss";
import valueParser from "postcss-value-parser";
import { luminance } from "../src/accent.ts";

/** 0~255 셋과 투명도 0~1 */
type RGBA = [number, number, number, number];
export type Scheme = "light" | "dark";

/** 디자인 파일이 범위에 정의한 토큰. contrast면 prefers-contrast: more의 값을 덮는다 */
export function readTokens(css: string, contrast = false): Map<string, string> {
  const out = new Map<string, string>();
  const collect = (more: boolean) =>
    postcss.parse(css).walkDecls(/^--/, (d) => {
      // 강조색을 준 범위처럼 조건이 더 붙은 규칙의 값은 기본값이 아니다
      const rule = d.parent as Rule;
      if (!/^(:where\()?\[data-nui-design="\w+"\]\)?$/.test(rule.selector ?? "")) return;
      const at = rule.parent as AtRule | undefined;
      const conditional = at?.type === "atrule";
      if (!more && conditional) return;
      if (more && !(conditional && at.name === "media" && at.params.replace(/\s/g, "") === "(prefers-contrast:more)")) return;
      out.set(d.prop, d.value);
    });
  collect(false);
  if (contrast) collect(true);
  return out;
}

const NAMED: Record<string, RGBA> = { transparent: [0, 0, 0, 0], white: [255, 255, 255, 1], black: [0, 0, 0, 1] };
const amount = (s: string) => (s.endsWith("%") ? parseFloat(s) / 100 : parseFloat(s));

/** 토큰의 색. var(), light-dark(), color-mix(in srgb), hex, rgb()를 푼다. 모르는 형식이면 던진다 */
export function resolveColor(value: string, tokens: Map<string, string>, scheme: Scheme): RGBA {
  const text = value.trim();
  const again = (v: string) => resolveColor(v, tokens, scheme);
  if (text.toLowerCase() in NAMED) return NAMED[text.toLowerCase()]!;
  const hex = /^#([\da-f]{3,8})$/i.exec(text)?.[1];
  if (hex) {
    const full = hex.length < 5 ? [...hex].map((d) => d + d).join("") : hex;
    const [r, g, b, a = 255] = full.match(/../g)!.map((h) => parseInt(h, 16)) as [number, number, number, number?];
    return [r, g, b, a / 255];
  }
  const node = valueParser(text).nodes[0];
  if (node?.type === "function") {
    const args: string[] = [""];
    for (const n of node.nodes) {
      if (n.type === "div" && n.value === ",") args.push("");
      else args[args.length - 1] += valueParser.stringify(n);
    }
    const [first = "", second = "", third = ""] = args.map((a) => a.trim());
    if (node.value === "var") {
      const next = tokens.get(first) ?? (second || undefined);
      if (next === undefined) throw new Error(`정의되지 않은 ${first}`);
      return again(next);
    }
    if (node.value === "light-dark") return again(scheme === "light" ? first : second);
    if (node.value === "rgb" || node.value === "rgba") {
      const n = text.slice(text.indexOf("(") + 1, -1).split(/[\s,/]+/).filter(Boolean);
      return [Number(n[0]), Number(n[1]), Number(n[2]), n[3] ? amount(n[3]) : 1];
    }
    if (node.value === "color-mix" && first === "in srgb") {
      const part = (s: string) => {
        const m = /^(.*?)(?:\s+([\d.]+%))?$/.exec(s)!;
        return { color: again(m[1]!), share: m[2] ? amount(m[2]) : undefined };
      };
      const [a, b] = [part(second), part(third)];
      const p = a.share ?? (b.share !== undefined ? 1 - b.share : 0.5);
      const q = b.share ?? 1 - p;
      const [wa, wb] = [p / (p + q), q / (p + q)];
      const alpha = a.color[3] * wa + b.color[3] * wb;
      const mix = (i: 0 | 1 | 2) => (alpha ? (a.color[i] * a.color[3] * wa + b.color[i] * b.color[3] * wb) / alpha : 0);
      return [mix(0), mix(1), mix(2), alpha * Math.min(1, p + q)];
    }
  }
  throw new Error(`풀 수 없는 색 ${text}`);
}

/** 투명한 색을 아래 색에 겹친다 */
const over = (top: RGBA, under: RGBA): RGBA => {
  const a = top[3] + under[3] * (1 - top[3]);
  const mix = (i: 0 | 1 | 2) => (a ? (top[i] * top[3] + under[i] * under[3] * (1 - top[3])) / a : 0);
  return [mix(0), mix(1), mix(2), a];
};

/**
 * fg 글자의 대비. layers는 위에서 아래로 겹친 면이고 마지막은 불투명해야 한다.
 * 이름은 `--nui-` 뒤만 적는다.
 */
export function contrast(fg: string, layers: readonly string[], tokens: Map<string, string>, scheme: Scheme): number {
  const color = (name: string) => resolveColor(`var(--nui-${name})`, tokens, scheme);
  const back = [...layers].reverse().map(color).reduce((under, top) => over(top, under));
  const [a, b] = [luminance(over(color(fg), back)), luminance(back)];
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

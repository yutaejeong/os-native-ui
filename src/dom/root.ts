import { accentStyle, type AccentProps } from "../accent.js";
import { behaviors } from "../behaviors/designs.js";
import type { DesignBehavior } from "../behaviors/types.js";
import { detectDesign } from "../detect.js";
import type { Design } from "../styles/contract.js";

export interface RootOptions extends AccentProps {
  /** "auto"는 기기에 맞춘다 */
  design?: "auto" | Design;
  scheme?: "system" | "light" | "dark";
  /** "auto"인데 기기가 iOS·macOS·Android·Windows가 아닐 때. 기본값 "windows" */
  fallback?: Design;
}

const ACCENT = ["--nui-accent", "--nui-accent-dark", "--nui-on-accent", "--nui-on-accent-dark"];

/**
 * 디자인, 명암, 강조색을 정한다. root는 보통 `<html>`이고, 그 아래가 모두 물려받는다.
 * 적은 것만 바꾼다. 강조색 넷은 한 벌이라 accent를 새로 주면 함께 바뀌고, 빈 문자열을 주면 디자인의 색으로 돌아간다.
 */
export function configure(root: HTMLElement, options: RootOptions) {
  const { design, scheme, fallback = "windows", accent } = options;
  const chosen = design === "auto" ? (detectDesign(navigator.userAgent, navigator.maxTouchPoints) ?? fallback) : design;
  if (chosen) root.dataset.nuiDesign = chosen;
  else root.dataset.nuiDesign ??= fallback;
  if (scheme) root.dataset.nuiScheme = scheme;
  else root.dataset.nuiScheme ??= "system";
  if (accent === undefined) return;
  root.toggleAttribute("data-nui-accent", !!accent);
  for (const name of ACCENT) root.style.removeProperty(name);
  for (const [name, value] of Object.entries(accentStyle(options))) root.style.setProperty(name, value);
}

/** 요소가 놓인 곳의 디자인 */
export const designOf = (el: Element) => (el.closest<HTMLElement>("[data-nui-design]")?.dataset.nuiDesign ?? "windows") as Design;
export const behaviorOf = (el: Element): DesignBehavior => behaviors[designOf(el)];

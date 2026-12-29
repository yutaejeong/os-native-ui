import { useCallback, useEffect, useRef, useState, type ReactNode, type Ref, type RefObject } from "react";
import { useIsoLayoutEffect } from "../behaviors/index.js";
import { parts } from "../parts.js";

export type Size = "small" | "medium" | "large";
export type Variant = "primary" | "secondary" | "outline" | "plain";
export type Tone = "neutral" | "accent" | "danger" | "success" | "warning";

/** 보이는 라벨이 없으면 스크린 리더가 읽을 이름을 반드시 준다 */
export type Named = { "aria-label": string; "aria-labelledby"?: string } | { "aria-label"?: undefined; "aria-labelledby": string };
export type Labelled = { label: ReactNode; "aria-label"?: undefined; "aria-labelledby"?: undefined } | ({ label?: undefined } & Named);

/** 값을 받으면 제어, 기본값만 받으면 비제어 */
export function useControlled<T>(value: T | undefined, initial: T, onChange?: (value: T) => void) {
  const [inner, setInner] = useState(initial);
  const current = value === undefined ? inner : value;
  const latest = useRef({ value, current, onChange });
  useIsoLayoutEffect(() => {
    latest.current = { value, current, onChange };
  });
  const set = useCallback((next: T) => {
    const now = latest.current;
    if (Object.is(next, now.current)) return;
    if (now.value === undefined) setInner(next);
    now.onChange?.(next);
  }, []);
  // 셋째는 소비자에게 알리지 않고 되돌린다(form reset)
  return [current, set, setInner as (next: T) => void] as const;
}

/** 안에서 쓸 ref와 소비자의 ref를 함께 단다 */
export function useMergedRef<T>(outer?: Ref<T>): [RefObject<T | null>, (node: T | null) => void] {
  const inner = useRef<T | null>(null);
  const merged = useCallback(
    (node: T | null) => {
      inner.current = node;
      if (typeof outer === "function") outer(node);
      else if (outer) (outer as { current: T | null }).current = node;
    },
    [outer],
  );
  return [inner, merged];
}

/** 요소가 속한 form이 초기화되면 부른다 */
export function useFormReset(ref: RefObject<HTMLElement | null>, onReset: () => void) {
  const latest = useRef(onReset);
  useIsoLayoutEffect(() => {
    latest.current = onReset;
  });
  useEffect(() => {
    const listener = (e: Event) => {
      if (!ref.current || !(e.target as Node).contains(ref.current)) return;
      // 브라우저가 값을 되돌린 다음에 맞춘다
      setTimeout(() => {
        if (!e.defaultPrevented) latest.current();
      });
    };
    document.addEventListener("reset", listener);
    return () => document.removeEventListener("reset", listener);
  }, [ref]);
}

/** React의 onChange가 불리도록 입력의 값을 바꾼다 */
export function setInputValue(input: HTMLInputElement, value: string) {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, value);
  input.dispatchEvent(new Event("input", { bubbles: true }));
}

/** 붙어 있는 애니메이션과 transition이 끝나면 풀린다. 끝없이 도는 것(진행 표시)은 기다리지 않는다 */
export async function settled(el: Element | null) {
  const running = el?.getAnimations?.({ subtree: true }) ?? [];
  const finite = running.filter((a) => a.effect?.getComputedTiming().endTime !== Infinity);
  await Promise.all(finite.map((a) => a.finished.catch(() => {})));
}

/** 닫힌 뒤에도 나가는 애니메이션이 끝날 때까지 그려 둔다 */
export function usePresence(open: boolean, ref: RefObject<Element | null>) {
  const [mounted, setMounted] = useState(open);
  if (open && !mounted) setMounted(true);
  useEffect(() => {
    if (open || !mounted) return;
    let live = true;
    void settled(ref.current).then(() => live && setMounted(false));
    return () => {
      live = false;
    };
  }, [open, mounted, ref]);
  return { mounted: mounted || open, state: open ? "open" : "closing" } as const;
}

/** 요소를 top layer에 올린다. popover가 없는 브라우저에서는 그 자리에 뜬다 */
export function showPopover(el: HTMLElement) {
  if (!el.showPopover) return;
  el.setAttribute("popover", "manual");
  if (!el.matches(":popover-open")) el.showPopover();
}
export function hidePopover(el: HTMLElement) {
  if (el.hidePopover && el.matches(":popover-open")) el.hidePopover();
}

const press = parts("press");
export const Press = () => <span {...press()} aria-hidden />;

/** inert는 React 18과 19가 다르게 받아서 요소에 직접 준다 */
const makeInert = (el: HTMLElement | null) => {
  if (el) el.inert = true;
};

/**
 * 떠 있는 선택 표시 안에 비치는 칸들의 복제본. 칸들과 같은 자리에 겹치고, 오리기와 확대는 CSS가 한다.
 * children에는 겉모습만 넣는다. id, 이름, 입력 요소가 있으면 안 된다.
 */
export function Lens({ as: Tag, part, children }: { as: "li" | "span"; part: (name: "lens" | "copy") => object; children: ReactNode }) {
  return (
    <Tag {...part("lens")} ref={makeInert} role={Tag === "li" ? "presentation" : undefined} aria-hidden>
      <span {...part("copy")}>{children}</span>
    </Tag>
  );
}

/** 직접 그린 아이콘. 24 격자이고 굵기는 CSS가 정한다 */
const PATHS = {
  check: "M5 12.5l4.5 4.5L19 7.5",
  minus: "M6 12h12",
  close: "M6 6l12 12M18 6L6 18",
  search: "M11 4a7 7 0 1 0 0 14a7 7 0 0 0 0-14zM16 16l4.5 4.5",
  chevron: "M9 5l7 7l-7 7",
  menu: "M4 7h16M4 12h16M4 17h16",
} as const;
const icon = parts("icon");

/** name은 내장 아이콘, children은 소비자의 아이콘. 뜻은 옆의 라벨이 전하므로 숨긴다. as는 컴포넌트의 부분 */
export function Icon({ name, children, as }: { name?: keyof typeof PATHS; children?: ReactNode; as?: { className: string } }) {
  return (
    <span {...icon("root", {}, as?.className)} aria-hidden>
      {name ? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
          <path d={PATHS[name]} />
        </svg>
      ) : (
        children
      )}
    </span>
  );
}

export const joinIds = (...ids: unknown[]) => ids.filter(Boolean).join(" ") || undefined;

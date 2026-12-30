import { useCallback, useEffect, useRef, useState, type ReactNode, type Ref, type RefObject } from "react";
import { settled } from "../behaviors/dom.js";
import { useIsoLayoutEffect } from "../behaviors/index.js";
import { PATHS } from "../icons.js";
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
      // 브라우저가 값을 되돌린 다음에 맞춘다. 그사이 앱이 폼을 없앴을 수 있다
      setTimeout(() => {
        if (!e.defaultPrevented && ref.current) latest.current();
      });
    };
    document.addEventListener("reset", listener);
    return () => document.removeEventListener("reset", listener);
  }, [ref]);
}

/**
 * 제어하는 확인란과 라디오는 폼을 초기화하면 브라우저가 첫 렌더의 상태로 되돌리고 React는 모른다. 지금 상태를 다시 넣는다.
 * React 19는 폼 action이 끝난 뒤에도 초기화한다
 */
export function useKeepChecked(ref: RefObject<HTMLInputElement | null>, checked: boolean | undefined) {
  useFormReset(ref, () => {
    if (checked !== undefined) ref.current!.checked = checked;
  });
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

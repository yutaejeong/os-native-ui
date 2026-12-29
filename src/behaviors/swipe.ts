import { settled } from "./dom.js";
import { attachTouchDrag } from "./touchDrag.js";
import type { SwipeBehavior, SwipeMode } from "./types.js";

/** 화면 가장자리의 이만큼은 시스템의 뒤로 가기에 맡긴다(px). 추정 */
const EDGE = 24;
/** 이보다 빠르게 튕기면 단추를 드러내거나 닫는다(px/ms). 추정 */
const FLICK = 0.3;
/** 단추 폭보다 더 밀 때 따라오는 비율. 추정 */
const STIFF = 0.2;

export type SwipeEdge = "start" | "end";

export interface SwipeOptions {
  /** 그쪽의 방식. 동작이 없으면 null */
  mode: (edge: SwipeEdge) => SwipeMode | null;
  /** 그쪽의 단추를 그리거나(동기) null이면 치운다 */
  show: (edge: SwipeEdge | null) => void;
  /** show로 그려진 단추들의 묶음 */
  panel: () => HTMLElement | null;
  /** 첫 동작을 실행한다 */
  run: (edge: SwipeEdge) => void;
}

/** 디자인에 없는 방식은 가장 가까운 방식으로 바꾼다 */
export const swipeMode = (mode: SwipeMode | undefined, { mode: own, modes }: SwipeBehavior): SwipeMode =>
  mode === undefined ? own : modes.includes(mode) ? mode : "reveal";

/** 열려 있는 행은 화면에 하나뿐이다 */
let closeOpened: (() => void) | null = null;

/**
 * 행을 옆으로 밀어 단추를 드러내거나 바로 실행하기. 터치만 받는다.
 * --nui-run-swipe(px, 오른쪽이 +)와 data-dragging, data-armed를 쓴다. 그리는 것은 CSS다.
 */
export function attachSwipe(el: HTMLElement, { distance, velocity }: SwipeBehavior, options: SwipeOptions) {
  let edge: SwipeEdge | null = null;
  let mode: SwipeMode = "reveal";
  /** 밀리는 방향. 오른쪽이 1 */
  let sign = 1;
  /** 단추들의 폭 */
  let width = 0;
  /** 끌기 시작할 때의 위치와 지금 위치. sign 방향이 + */
  let base = 0;
  let at = 0;
  let armed = false;
  let opened = false;

  const place = (v: number) => {
    at = v;
    el.style.setProperty("--nui-run-swipe", `${sign * v}px`);
  };
  const arm = (on: boolean) => {
    armed = on;
    el.toggleAttribute("data-armed", on);
  };
  const outside = (e: Event) => {
    if (!el.contains(e.target as Node)) close();
  };
  const escape = (e: KeyboardEvent) => {
    if (e.key === "Escape") close();
  };
  const unlisten = () => {
    opened = false;
    if (closeOpened === close) closeOpened = null;
    removeEventListener("pointerdown", outside, true);
    removeEventListener("scroll", close, true);
    removeEventListener("keydown", escape, true);
  };
  const close = () => {
    unlisten();
    arm(false);
    if (!edge) return;
    place(0);
    void settled(el).then(() => {
      // 닫히는 동안 다시 끌었으면 그대로 둔다
      if (!edge || at || el.dataset.dragging !== undefined) return;
      edge = null;
      options.show(null);
      el.style.removeProperty("--nui-run-swipe");
    });
  };
  const open = () => {
    place(width);
    if (opened) return;
    closeOpened?.();
    opened = true;
    closeOpened = close;
    addEventListener("pointerdown", outside, true);
    addEventListener("scroll", close, true);
    addEventListener("keydown", escape, true);
  };

  const detach = attachTouchDrag(el, {
    axis: "x",
    begin: ({ dx }, e) => {
      const x = e.touches[0]!.clientX - dx;
      if (x < EDGE || x > innerWidth - EDGE) return false;
      for (let n = e.target as HTMLElement | null; n && n !== el; n = n.parentElement) {
        const { touchAction, overflowX } = getComputedStyle(n);
        // 슬라이더와 손잡이, 옆으로 스크롤되는 것은 제 손짓이 따로 있다
        if (n.matches("input[type=range]") || touchAction === "none" || (n.scrollWidth > n.clientWidth && /auto|scroll/.test(overflowX))) return false;
      }
      if (!edge) {
        const next: SwipeEdge = dx > 0 === (getComputedStyle(el).direction === "rtl") ? "end" : "start";
        const own = options.mode(next);
        if (!own) return false;
        closeOpened?.();
        edge = next;
        mode = own;
        sign = dx > 0 ? 1 : -1;
        place(0);
        options.show(edge);
        width = options.panel()?.scrollWidth ?? 0;
      }
      base = at;
      el.dataset.dragging = "";
      return true;
    },
    move: ({ dx }) => {
      const v = Math.max(0, base + sign * dx);
      place(mode === "reveal" && v > width ? width + (v - width) * STIFF : Math.min(v, el.offsetWidth));
      const need = Math.min(distance(el.offsetWidth), el.offsetWidth);
      // 단추를 드러내는 방식에서는 단추가 다 보인 다음부터 센다
      arm(mode !== "reveal" && v >= (mode === "both" ? Math.min(Math.max(need, width + 56), el.offsetWidth) : need));
    },
    end: ({ vx }, cancelled) => {
      delete el.dataset.dragging;
      const v = sign * vx;
      const flung = mode === "execute" && velocity !== null && v > velocity && at > 24;
      if (!cancelled && (armed || flung)) {
        const which = edge!;
        close();
        options.run(which);
      } else if (!cancelled && mode !== "execute" && (v > FLICK || (at > width / 2 && v > -FLICK))) open();
      else close();
    },
  });
  /** 열린 행의 내용을 누르면 그 일을 하지 않고 닫기만 한다 */
  const click = (e: MouseEvent) => {
    if (!opened || options.panel()?.contains(e.target as Node)) return;
    e.preventDefault();
    e.stopPropagation();
    close();
  };
  el.addEventListener("click", click, true);
  return {
    close,
    destroy() {
      detach();
      unlisten();
      el.removeEventListener("click", click, true);
      delete el.dataset.dragging;
      arm(false);
      edge = null;
      el.style.removeProperty("--nui-run-swipe");
    },
  };
}

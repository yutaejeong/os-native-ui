import { swallowClick, type Point } from "./dom.js";

export interface LongPress {
  /** 이만큼 누르고 있으면 연다(ms) */
  delay: number;
  /** 이보다 많이 움직이면 그만둔다(px) */
  slop: number;
}

export interface LongPressOptions extends Partial<LongPress> {
  /** false를 돌려주면 길게 누르지 않은 것으로 친다(뒤따르는 click이 살아 있다) */
  onLongPress: (point: Point, target: Element) => boolean | void;
}

/**
 * 손가락이나 펜으로 길게 누르기. 마우스는 받지 않는다. 손을 뗄 때의 click은 삼키고, 누른 채 움직여도 스크롤하지 않는다.
 * 키보드로는 길게 누를 수 없으므로 같은 일을 하는 다른 길을 함께 둔다. 돌려주는 함수로 뗀다.
 */
export const attachLongPress = (el: HTMLElement, options: LongPressOptions): (() => void) => createLongPress(el, options).destroy;

/** cancel은 재고 있던 것을 그만두고, active는 이번 누르기가 이미 길게 누르기로 끝났는지다 */
export function createLongPress(el: HTMLElement, { onLongPress, delay = 500, slop = 10 }: LongPressOptions) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let at: Point = { x: 0, y: 0 };
  let fired = false;
  const cancel = () => {
    clearTimeout(timer);
    timer = undefined;
  };
  const down = (e: PointerEvent) => {
    cancel();
    fired = false;
    if (e.pointerType === "mouse" || !e.isPrimary || e.button !== 0) return;
    const target = e.target as Element;
    at = { x: e.clientX, y: e.clientY };
    timer = setTimeout(() => {
      timer = undefined;
      if (onLongPress(at, target) === false) return;
      fired = true;
      swallowClick();
    }, delay);
  };
  const move = (e: PointerEvent) => {
    if (timer && Math.hypot(e.clientX - at.x, e.clientY - at.y) > slop) cancel();
  };
  const hold = (e: TouchEvent) => {
    if (fired && e.cancelable) e.preventDefault();
  };
  el.addEventListener("pointerdown", down);
  el.addEventListener("pointermove", move);
  el.addEventListener("pointerup", cancel);
  el.addEventListener("pointercancel", cancel);
  el.addEventListener("touchmove", hold, { passive: false });
  addEventListener("scroll", cancel, true);
  return {
    cancel,
    active: () => fired,
    destroy() {
      cancel();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", cancel);
      el.removeEventListener("pointercancel", cancel);
      el.removeEventListener("touchmove", hold);
      removeEventListener("scroll", cancel, true);
    },
  };
}

/** 붙어 있는 애니메이션과 transition이 끝나면 풀린다. 끝없이 도는 것(진행 표시)은 기다리지 않는다 */
export async function settled(el: Element | null) {
  const running = el?.getAnimations?.({ subtree: true }) ?? [];
  const finite = running.filter((a) => a.effect?.getComputedTiming().endTime !== Infinity);
  await Promise.all(finite.map((a) => a.finished.catch(() => {})));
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

/** 사용자가 친 것처럼 입력의 값을 바꾼다. React의 onChange도 불린다 */
export function setInputValue(input: HTMLInputElement, value: string) {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, value);
  input.dispatchEvent(new Event("input", { bubbles: true }));
}

/**
 * sticky 막대가 붙을 기준이 되는 스크롤 영역. 지금 넘치는지는 보지 않으므로 마운트할 때 쓴다.
 * overflow-x만 준 요소도 여기에 든다(overflow-y가 auto로 계산되고 sticky도 그것에 붙는다). 없으면 null(뷰포트)
 */
export function scrollerOf(el: HTMLElement): HTMLElement | null {
  for (let n = el.parentElement; n && n !== document.body && n !== document.documentElement; n = n.parentElement) {
    if (/auto|scroll|overlay/.test(getComputedStyle(n).overflowY)) return n;
  }
  return null;
}

/** 지금 위아래로 움직일 수 있는 가장 가까운 조상. 넘치는지까지 보므로 손짓을 시작할 때 쓴다. 없으면 뷰포트 */
export function scrollableOf(el: HTMLElement): Element {
  for (let n = scrollerOf(el); n; n = scrollerOf(n)) if (n.scrollHeight > n.clientHeight) return n;
  return document.scrollingElement ?? document.documentElement;
}

export interface Point {
  x: number;
  y: number;
}
/** 메뉴를 놓을 기준. 요소이거나 화면 좌표(DOMRect도 된다) */
export type Anchor = Element | (Point & { width?: number; height?: number });

let release = () => {};

/** 지금 누르고 있는 것이 만들 click을 삼키고 초점도 옮기지 않게 한다. 다음에 누르기 시작하면 풀린다 */
export function swallowClick() {
  // 한 번 누르는 동안 여럿이 불러도 하나만 기다린다
  release();
  const mouse = (e: Event) => e.preventDefault();
  const click = (e: MouseEvent) => {
    // 키보드와 스크립트가 만든 click은 횟수가 0이다
    if (!e.detail) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    release();
  };
  addEventListener("mousedown", mouse, true);
  addEventListener("click", click, true);
  // 지금 처리 중인 pointerdown에 바로 풀리지 않게 한다
  const timer = setTimeout(() => addEventListener("pointerdown", stop, true));
  const stop = () => {
    clearTimeout(timer);
    removeEventListener("mousedown", mouse, true);
    removeEventListener("click", click, true);
    removeEventListener("pointerdown", stop, true);
  };
  release = stop;
}

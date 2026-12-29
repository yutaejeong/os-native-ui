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

/** 자신을 담은 스크롤 영역. 없으면 null(뷰포트) */
export function scrollerOf(el: HTMLElement): HTMLElement | null {
  for (let n = el.parentElement; n && n !== document.body && n !== document.documentElement; n = n.parentElement) {
    if (/auto|scroll|overlay/.test(getComputedStyle(n).overflowY)) return n;
  }
  return null;
}

/** 실제로 위아래로 스크롤되는 가장 가까운 조상. overflow-x만 준 요소도 overflow-y가 auto로 계산되므로 넘치는지까지 본다. 없으면 뷰포트 */
export function scrollableOf(el: HTMLElement): Element {
  for (let n = scrollerOf(el); n; n = scrollerOf(n)) if (n.scrollHeight > n.clientHeight) return n;
  return document.scrollingElement ?? document.documentElement;
}

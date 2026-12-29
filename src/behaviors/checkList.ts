/**
 * 확인란이 든 목록에서 여러 행을 한꺼번에 고르기.
 * 화살표·Home·End는 초점만 옮기고, Shift를 함께 누르면 고른 범위를 늘리거나 줄인다. Shift+누르기는 마지막에 바꾼 행까지, Ctrl/⌘+A는 모두 고른다.
 * toggle은 그 입력을 사용자가 누른 것처럼 바꾼다.
 */
export function attachCheckList(el: HTMLElement, selector: string, toggle: (input: HTMLInputElement) => void) {
  /** 마지막에 바꾼 행(누르기)과 Shift를 누르기 시작한 행(키보드) */
  let anchor: HTMLInputElement | null = null;
  let start: HTMLInputElement | null = null;
  let shift = false;
  /** 여기서 바꾸는 중에 생긴 change는 새 기준이 아니다 */
  let busy = false;
  const inputs = () => [...el.querySelectorAll<HTMLInputElement>(selector)].filter((n) => !n.disabled);
  const set = (list: HTMLInputElement[], on: boolean) => {
    busy = true;
    for (const input of list) if (input.checked !== on) toggle(input);
    busy = false;
  };

  // 라벨이 넘겨준 click에는 Shift가 남지 않는 브라우저가 있어 처음 누른 것을 본다
  const press = (e: MouseEvent) => {
    if (e.detail) shift = e.shiftKey;
  };
  const change = (e: Event) => {
    const input = e.target as HTMLInputElement;
    if (busy || !input.matches(selector)) return;
    const all = inputs();
    const from = shift && anchor ? all.indexOf(anchor) : -1;
    const to = all.indexOf(input);
    shift = false;
    anchor = input;
    start = null;
    if (from >= 0) set(all.slice(Math.min(from, to), Math.max(from, to) + 1), input.checked);
  };
  const key = (e: KeyboardEvent) => {
    const input = e.target as HTMLInputElement;
    if (!input.matches(selector) || e.altKey) return;
    const all = inputs();
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "a") {
      e.preventDefault();
      set(all, true);
      return;
    }
    if (e.ctrlKey || e.metaKey) return;
    const i = all.indexOf(input);
    const to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: all.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const next = all[to];
    if (!next || next === input) return;
    if (e.shiftKey) {
      if (!start || !all.includes(start)) start = input;
      const a = all.indexOf(start);
      const within = (n: number) => (n - a) * (n - to) <= 0;
      // 범위에서 빠진 행은 풀고, 들어온 행은 고른다
      set(all.slice(Math.min(i, to), Math.max(i, to) + 1).filter((n) => !within(all.indexOf(n))), false);
      set(all.filter((_, n) => within(n)), true);
    } else start = null;
    next.focus();
  };
  el.addEventListener("click", press, true);
  el.addEventListener("change", change);
  el.addEventListener("keydown", key);
  return () => {
    el.removeEventListener("click", press, true);
    el.removeEventListener("change", change);
    el.removeEventListener("keydown", key);
  };
}

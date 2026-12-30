export interface ToolbarOptions {
  /** 막대의 항목. 막대 안의 순서 그대로 */
  items: () => readonly HTMLElement[];
  /** 자리가 모자랄 때 끝쪽부터 넘친다. true면 끝까지 남는다 */
  pinned: (index: number) => boolean;
  /** 넘침 단추를 담은 요소 */
  more: () => HTMLElement | null;
  /** 막대에 들어가지 않고 언제나 넘침 메뉴에 있는 항목이 있는지 */
  always: () => boolean;
  /** 넘친 항목의 번호. 달라졌을 때만 부른다 */
  onChange: (hidden: readonly number[]) => void;
}

const CONTROLS = "button:not(:disabled), a[href]";
const HIDDEN = "data-hidden";

/**
 * 막대에 들어가지 않는 항목을 숨기고 넘침 단추를 보인다. 화살표로 옮겨 다니고 Tab은 한 번만 멈춘다(APG toolbar).
 * 항목의 `data-hidden`과 루트의 `data-overflowing`, 단추의 tabindex는 여기서만 쓴다.
 * 항목이 바뀌면 update를 부른다
 */
export function attachToolbar(el: HTMLElement, { items, pinned, more, always, onChange }: ToolbarOptions) {
  let last: string | null = null;
  let current: HTMLElement | null = null;
  const shown = (n: Element) => !n.closest(`[${HIDDEN}]`) && (el.hasAttribute("data-overflowing") || !more()?.contains(n));
  /** 막대의 단추에서 연 메뉴도 막대 안에 있다. 그 항목은 막대의 것이 아니다 */
  const buttons = () => [...el.querySelectorAll<HTMLElement>(CONTROLS)].filter((n) => !n.closest("[role=menu]"));
  const controls = () => buttons().filter(shown);
  const rove = () => {
    const all = controls();
    if (!current || !all.includes(current)) current = all[0] ?? null;
    for (const n of buttons()) n.tabIndex = n === current ? 0 : -1;
  };

  const update = () => {
    const all = items();
    const active = el.contains(document.activeElement) ? (document.activeElement as HTMLElement) : null;
    const fits = () => el.scrollWidth <= el.clientWidth;
    const hidden: number[] = [];
    // 묶음은 보이는 항목이 하나도 없으면 여백까지 사라진다
    const groups = new Set(all.map((n) => n.parentElement!));
    const sync = () => {
      for (const g of groups) g.toggleAttribute(HIDDEN, all.every((n) => n.parentElement !== g || n.hasAttribute(HIDDEN)));
    };
    for (const n of all) n.removeAttribute(HIDDEN);
    sync();
    // 재는 동안에도 넘침 단추를 display로 숨기지 않는다. 열려 있는 메뉴가 깜빡인다
    const box = more();
    if (box && !always()) Object.assign(box.style, { position: "absolute", insetInlineStart: "0" });
    const over = always() || (!fits() && all.some((_, i) => !pinned(i)));
    box?.style.removeProperty("position");
    box?.style.removeProperty("inset-inline-start");
    el.toggleAttribute("data-overflowing", over);
    if (over) {
      // 넘침 단추도 한 자리를 차지한다
      for (let i = all.length - 1; i >= 0 && !fits(); i--) {
        if (pinned(i)) continue;
        all[i]!.setAttribute(HIDDEN, "");
        hidden.unshift(i);
        sync();
      }
    }
    rove();
    if (active) {
      // 초점이 있던 단추가 메뉴로 들어가면 넘침 단추로 옮긴다
      const to = shown(active) ? active : (more()?.querySelector<HTMLElement>(CONTROLS) ?? null);
      const next = to && shown(to) ? to : current;
      if (next !== document.activeElement) next?.focus({ preventScroll: true });
    }
    const key = hidden.join();
    if (key !== last) {
      last = key;
      onChange(hidden);
    }
  };

  const focusin = (e: FocusEvent) => {
    const to = (e.target as Element).closest<HTMLElement>(CONTROLS);
    if (!to || !controls().includes(to)) return;
    current = to;
    rove();
  };
  const keydown = (e: KeyboardEvent) => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    const all = controls();
    const at = all.indexOf(document.activeElement as HTMLElement);
    if (at < 0) return;
    const forward = getComputedStyle(el).direction === "rtl" ? "ArrowLeft" : "ArrowRight";
    let to: number;
    if (e.key === forward) to = at + 1;
    else if (e.key === "ArrowLeft" || e.key === "ArrowRight") to = at - 1;
    else if (e.key === "Home") to = 0;
    else if (e.key === "End") to = -1;
    else return;
    e.preventDefault();
    all.at(to % all.length)!.focus();
  };

  // 글꼴이 늦게 오거나 라벨이 바뀌면 항목의 너비만 바뀐다
  const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
  let watched: readonly HTMLElement[] = [];
  const watch = () => {
    const now = items();
    for (const n of watched) if (!now.includes(n)) ro?.unobserve(n);
    for (const n of now) if (!watched.includes(n)) ro?.observe(n);
    watched = now;
  };
  ro?.observe(el);
  watch();
  update();
  el.addEventListener("focusin", focusin);
  el.addEventListener("keydown", keydown);
  return {
    update() {
      watch();
      update();
    },
    destroy() {
      ro?.disconnect();
      el.removeEventListener("focusin", focusin);
      el.removeEventListener("keydown", keydown);
    },
  };
}

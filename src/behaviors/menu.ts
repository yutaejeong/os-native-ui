import { hidePopover, showPopover, swallowClick, type Anchor } from "./dom.js";

/** 화면 가장자리와의 최소 거리(px) */
const EDGE = 8;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(v, Math.max(lo, hi)));

const isElement = (a: Anchor): a is Element => "nodeType" in a;
const isPoint = (a: Anchor) => !isElement(a) && !a.width && !a.height;

/**
 * 기준 아래에 앞쪽을 맞춰 놓고, 자리가 없으면 위로 올린다. 좌표에서 열면 옆으로도 뒤집는다.
 * transform은 재는 값에 섞이지 않는다
 */
function place(el: HTMLElement, a: DOMRect, gap: number, point: boolean) {
  const { offsetWidth: w, offsetHeight: h } = el;
  const { clientWidth: vw } = document.documentElement;
  const vh = innerHeight;
  const rtl = getComputedStyle(el).direction === "rtl";
  const start = rtl ? a.right - w : a.left;
  const other = rtl ? a.left : a.right - w;
  const fits = (v: number) => v >= EDGE && v + w <= vw - EDGE;
  const x = clamp(point && !fits(start) && fits(other) ? other : start, EDGE, vw - w - EDGE);
  const below = a.bottom + gap;
  const above = a.top - gap - h;
  const up = below + h > vh - EDGE && above >= EDGE;
  const y = up ? above : clamp(below, EDGE, vh - h - EDGE);
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  el.style.setProperty("--nui-run-anchor-x", `${clamp((a.left + a.right) / 2 - x, 0, w)}px`);
  el.style.setProperty("--nui-run-anchor-y", `${up ? h : 0}px`);
}

/** 항목 옆에 첫 줄을 맞춰 놓는다. 양쪽 다 자리가 없으면 false */
function placeBeside(el: HTMLElement, a: DOMRect, gap: number) {
  const { offsetWidth: w, offsetHeight: h } = el;
  const { clientWidth: vw } = document.documentElement;
  const css = getComputedStyle(el);
  const right = a.right + gap;
  const left = a.left - gap - w;
  const fits = (v: number) => v >= EDGE && v + w <= vw - EDGE;
  const x = (css.direction === "rtl" ? [left, right] : [right, left]).find(fits);
  if (x === undefined) return false;
  const top = a.top - el.clientTop - (parseFloat(css.paddingTop) || 0);
  const y = clamp(top, EDGE, innerHeight - h - EDGE);
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  el.style.setProperty("--nui-run-anchor-x", `${x === right ? 0 : w}px`);
  el.style.setProperty("--nui-run-anchor-y", `${clamp((a.top + a.bottom) / 2 - y, 0, h)}px`);
  return true;
}

/** 가리킨 채 이만큼 머물면 하위 메뉴를 여닫는다(ms). 옆의 메뉴로 비스듬히 건너갈 시간이기도 하다. 추정 */
const HOVER = 300;

/** 하위 메뉴를 가진 항목이 가리키는 메뉴. 열려 있을 때만 있다 */
const submenuOf = (item: Element | null | undefined) => {
  const id = item?.getAttribute("aria-controls");
  return id ? (item!.getRootNode() as Document).getElementById(id) : null;
};

/** 함수는 쓸 때마다 부르므로 언제나 지금 값을 돌려준다 */
export interface MenuOptions {
  /** 메뉴의 자리. 요소면 여는 단추로 보고, 누르면 자기 click으로 닫으므로 바깥으로 치지 않는다 */
  anchor: () => Anchor | null | undefined;
  /** 기준과의 간격(px). 요소일 때와 좌표일 때 */
  offset: { element: number; point: number };
  /** 열 때 초점을 줄 항목. null이면 초점을 옮기지 않는다 */
  from: "first" | "last" | null;
  /** 닫는 애니메이션이 도는 동안에는 false */
  isOpen: () => boolean;
  /** refocus가 true면 여는 단추로 초점을 돌려준다 */
  onClose: (refocus: boolean) => void;
  /** 바깥을 눌러 닫을 때 그 click이 아래의 것을 누르지 않게 한다 */
  blockOutsideClick?: () => boolean | undefined;
  /** 하위 메뉴를 가진 항목(`aria-haspopup`)을 여닫는다. item이 null이면 모두 닫는다. focus면 그 첫 항목으로 간다 */
  onSubmenu?: (item: HTMLElement | null, focus: boolean) => void;
  /** 가리켜도 하위 메뉴를 연다 */
  hover?: boolean;
  /** 다른 메뉴의 항목에서 연 하위 메뉴다. 바깥 누르기는 그 메뉴가 맡는다 */
  sub?: {
    /** 항목의 옆에 둔다. 자리가 없으면 아래에 둔다 */
    beside: boolean;
    /** 메뉴를 모두 닫는다 */
    onCloseAll: () => void;
  };
}

/** 메뉴를 띄우고 자리, 키보드, 바깥 누르기를 맡는다. 항목은 role이 menuitem으로 시작하는 요소다 */
export function attachMenu(el: HTMLElement, { anchor, offset, from, isOpen, onClose, blockOutsideClick, onSubmenu, hover, sub }: MenuOptions) {
  const inside = (t: Node) => el.contains(t) || [...el.querySelectorAll("[aria-haspopup]")].some((i) => submenuOf(i)?.contains(t));
  const items = () => [...el.querySelectorAll<HTMLElement>("[role^=menuitem]")];
  /** 기준 요소가 사라지거나 숨으면 마지막 자리에 머문다 */
  let rect = new DOMRect();
  const update = () => {
    const a = anchor();
    if (!a) return;
    if (!isElement(a)) rect = new DOMRect(a.x, a.y, a.width, a.height);
    else if (a.isConnected) {
      const now = a.getBoundingClientRect();
      if (now.width || now.height || !rect.width) rect = now;
    }
    if (sub?.beside && placeBeside(el, rect, offset.element)) return;
    const point = isPoint(a);
    place(el, rect, point ? offset.point : offset.element, point);
  };
  const moved = (e: Event) => {
    if (e.type === "scroll" && inside(e.target as Node)) return;
    const a = anchor();
    // 좌표는 스크롤을 따라갈 수 없다
    if (a && !isElement(a)) {
      if (isOpen()) onClose(false);
    } else update();
  };
  const outside = (e: Event) => {
    const t = e.target as Node;
    const a = anchor();
    if (!isOpen() || inside(t) || (a && isElement(a) && a.contains(t))) return;
    // 아래로 가지 않는 누르기라면 초점은 열기 전 자리로 돌아간다
    const blocked = !!blockOutsideClick?.();
    if (blocked) swallowClick();
    onClose(blocked);
  };

  let typed = "";
  let typedAt = -Infinity;
  const keydown = (e: KeyboardEvent) => {
    // 메뉴가 떠 있는 동안 앱의 단축키(Delete 등)가 아래에서 듣지 않게 한다
    e.stopPropagation();
    const all = items();
    const at = all.indexOf(document.activeElement as HTMLElement);
    const go = (i: number) => {
      onSubmenu?.(null, false);
      all[(i + all.length) % all.length]?.focus();
    };
    const row = all.filter((n) => n.closest("[role=group]"));
    const inRow = row.indexOf(all[at]!);
    const rtl = getComputedStyle(el).direction === "rtl";
    const forward = e.key === (rtl ? "ArrowLeft" : "ArrowRight");
    const back = e.key === (rtl ? "ArrowRight" : "ArrowLeft");
    // 가로줄은 위아래로는 한 항목처럼 지나고, 줄 안에서는 좌우로 옮긴다
    if (e.key === "ArrowDown") go(inRow < 0 ? at + 1 : row.length);
    else if (e.key === "ArrowUp") go(at < 0 ? -1 : inRow >= 0 ? -1 : at === row.length && row.length ? 0 : at - 1);
    else if ((forward || back) && inRow >= 0) row[(inRow + (forward ? 1 : row.length - 1)) % row.length]!.focus();
    else if (forward && all[at]?.matches("[aria-haspopup]:not([aria-disabled=true])")) onSubmenu?.(all[at]!, true);
    else if (back && sub) onClose(true);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(-1);
    else if (e.key === "Escape") onClose(true);
    else if (e.key === "Tab") return sub ? sub.onCloseAll() : onClose(true); // 단추로 돌아간 뒤 브라우저가 다음으로 옮긴다
    else if (e.key === " " && document.activeElement?.matches("a")) (document.activeElement as HTMLElement).click();
    else if (e.key.length === 1 && e.key !== " " && !e.ctrlKey && !e.metaKey && !e.altKey) {
      // 이어서 친 글자는 붙이고, 같은 글자를 거듭 치면 다음 것으로 간다
      const key = e.key.toLowerCase();
      const again = e.timeStamp - typedAt < 500;
      typed = again && typed !== key ? typed + key : key;
      typedAt = e.timeStamp;
      const start = typed.length > 1 ? at : at + 1;
      const rotated = all.map((_, i) => all[(start + i + all.length) % all.length]!);
      const name = (n: Element) => n.getAttribute("aria-label") ?? n.querySelector(".nui-menu__label")?.textContent ?? "";
      rotated.find((n) => name(n).trim().toLowerCase().startsWith(typed))?.focus();
    } else return;
    e.preventDefault();
  };

  let timer: ReturnType<typeof setTimeout> | undefined;
  let over: Element | null = null;
  const move = (e: PointerEvent) => {
    const item = (e.target as Element).closest("[role^=menuitem]");
    if (e.pointerType !== "mouse" || item === over) return;
    over = item;
    clearTimeout(timer);
    if (item) timer = setTimeout(() => isOpen() && onSubmenu?.(item.matches("[aria-haspopup]:not([aria-disabled=true])") ? (item as HTMLElement) : null, false), HOVER);
  };
  const leave = () => {
    over = null;
    clearTimeout(timer);
  };

  showPopover(el);
  update();
  const opened = anchor();
  // 가리켜서 연 메뉴는 아직 고른 항목이 없다. 화살표를 누르면 첫 항목으로 간다
  const first = opened && isPoint(opened) ? el : items().at(from === "last" ? -1 : 0);
  if (from) first?.focus({ preventScroll: true });
  // 스크롤되는 조상이 움직여도 단추를 따라간다
  addEventListener("scroll", moved, true);
  addEventListener("resize", moved);
  if (!sub) document.addEventListener("pointerdown", outside, true);
  if (hover) {
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
  }
  el.addEventListener("keydown", keydown);
  return () => {
    leave();
    el.removeEventListener("pointermove", move);
    el.removeEventListener("pointerleave", leave);
    removeEventListener("scroll", moved, true);
    removeEventListener("resize", moved);
    document.removeEventListener("pointerdown", outside, true);
    el.removeEventListener("keydown", keydown);
    hidePopover(el);
  };
}
